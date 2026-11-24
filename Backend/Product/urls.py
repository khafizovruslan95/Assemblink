from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ProductViewSet, ProductImageUploadView, ProductSpecificationViewSet,
    ProductReviewViewSet, ProductQuestionViewSet
)

router = DefaultRouter()
# Товары: /api/products/ и /api/products/<id>/
router.register(r'products', ProductViewSet, basename='product')

# Картинки товаров: /api/product-images/
router.register(r'product-images', ProductImageUploadView, basename='product-image')

# Характеристики: /api/specifications/
router.register(r'specifications', ProductSpecificationViewSet, basename='specification')

# Отзывы: /api/reviews/?product=<id>
router.register(r'reviews', ProductReviewViewSet, basename='review')

# Вопросы: /api/questions/?product=<id>
router.register(r'questions', ProductQuestionViewSet, basename='question')

urlpatterns = [
    path('', include(router.urls)),
]