from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register('books', views.BookViewSet, basename='book')
router.register('categories', views.CategoryViewSet, basename='category')
router.register('borrowings', views.BorrowRecordViewSet, basename='borrowing')

urlpatterns = [
    path('register/', views.register),
    path('login/', views.login),
    path('', include(router.urls)),
]