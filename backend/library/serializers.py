from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Book, BorrowRecord, Category


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def validate_email(self, value):
        if not value:
            raise serializers.ValidationError('Email is required.')
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('This email is already registered.')
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
        )


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']


class BookSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Book
        fields = [
            'id', 'title', 'author', 'description', 'category',
            'category_name', 'total_copies', 'available_copies', 'created_at',
        ]
        read_only_fields = ['available_copies', 'created_at']

    def validate_total_copies(self, value):
        if value < 1:
            raise serializers.ValidationError('There must be at least 1 copy.')
        return value

    def create(self, validated_data):
        validated_data['available_copies'] = validated_data['total_copies']
        return super().create(validated_data)

    def update(self, instance, validated_data):
        new_total = validated_data.get('total_copies', instance.total_copies)
        borrowed = instance.total_copies - instance.available_copies
        if new_total < borrowed:
            raise serializers.ValidationError(
                {'total_copies': f'{borrowed} copies are currently borrowed.'}
            )
        instance.available_copies = new_total - borrowed
        return super().update(instance, validated_data)


class BorrowRecordSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='book.title', read_only=True)
    book_author = serializers.CharField(source='book.author', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = BorrowRecord
        fields = [
            'id', 'book', 'book_title', 'book_author', 'username',
            'borrowed_at', 'due_date', 'returned_at',
        ]