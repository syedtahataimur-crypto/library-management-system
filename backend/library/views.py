from datetime import timedelta

from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response

from .models import Book, BorrowRecord, Category
from .serializers import (
    BookSerializer, BorrowRecordSerializer,
    CategorySerializer, RegisterSerializer,
)


def auth_payload(user):
    token, _ = Token.objects.get_or_create(user=user)
    return {
        'token': token.key,
        'username': user.username,
        'is_staff': user.is_staff,
    }


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response(auth_payload(user), status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    user = authenticate(
        username=request.data.get('username'),
        password=request.data.get('password'),
    )
    if user is None:
        return Response(
            {'detail': 'Invalid username or password.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    return Response(auth_payload(user))


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [IsAuthenticated()]
        return [IsAdminUser()]


class BookViewSet(viewsets.ModelViewSet):
    serializer_class = BookSerializer

    def get_queryset(self):
        queryset = Book.objects.select_related('category')
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(author__icontains=search)
            )
        return queryset

    def get_permissions(self):
        if self.action in ('list', 'retrieve', 'borrow'):
            return [IsAuthenticated()]
        return [IsAdminUser()]

    @action(detail=True, methods=['post'])
    def borrow(self, request, pk=None):
        with transaction.atomic():
            book = get_object_or_404(Book, pk=pk)

            if book.available_copies < 1:
                return Response(
                    {'detail': 'No copies of this book are available.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            already = BorrowRecord.objects.filter(
                user=request.user, book=book, returned_at__isnull=True
            ).exists()
            if already:
                return Response(
                    {'detail': 'You have already borrowed this book.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            record = BorrowRecord.objects.create(
                user=request.user,
                book=book,
                due_date=timezone.now().date() + timedelta(days=14),
            )
            book.available_copies -= 1
            book.save()

        return Response(
            BorrowRecordSerializer(record).data,
            status=status.HTTP_201_CREATED,
        )


class BorrowRecordViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BorrowRecordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = BorrowRecord.objects.select_related('book', 'user')
        if self.request.user.is_staff:
            return queryset
        return queryset.filter(user=self.request.user)

    @action(detail=True, methods=['post'], url_path='return')
    def return_book(self, request, pk=None):
        with transaction.atomic():
            record = self.get_object()

            if record.returned_at is not None:
                return Response(
                    {'detail': 'This book was already returned.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            record.returned_at = timezone.now()
            record.save()
            record.book.available_copies += 1
            record.book.save()

        return Response(BorrowRecordSerializer(record).data)