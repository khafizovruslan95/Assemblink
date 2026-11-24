from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Avg
from django.shortcuts import get_object_or_404

from .models import Product, ProductImage, ProductSpecification, ProductReview, ProductQuestion
from .serializers import (
    ProductListSerializer, ProductDetailSerializer, ProductCreateUpdateSerializer,
    ProductImageSerializer, ProductSpecificationSerializer,
    ProductReviewSerializer, ProductQuestionSerializer
)


class ProductViewSet(viewsets.ModelViewSet):
    """
    CRUD для товаров.
    Читать могут все, создавать/редактировать — только авторизованные (свои товары).
    """
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        # Показываем только активные товары
        return Product.objects.filter(is_active=True).order_by('-created_at')

    def get_serializer_class(self):
        if self.action == 'list':
            return ProductListSerializer
        if self.action in ('create', 'update', 'partial_update'):
            return ProductCreateUpdateSerializer
        return ProductDetailSerializer

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # Увеличиваем счетчик просмотров
        Product.objects.filter(pk=instance.pk).update(views=instance.views + 1)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class ProductImageUploadView(viewsets.ModelViewSet):
    """Загрузка и удаление изображений товара."""
    serializer_class = ProductImageSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return ProductImage.objects.filter(product__author=self.request.user)

    def perform_create(self, serializer):
        product_id = self.request.data.get('product')
        product = get_object_or_404(Product, id=product_id, author=self.request.user)
        
        # Если ставим is_main=True, снимаем флаг с других картинок
        is_main = self.request.data.get('is_main') in ['true', 'True', True]
        if is_main:
            ProductImage.objects.filter(product=product).update(is_main=False)
            
        serializer.save(product=product, is_main=is_main)


class ProductSpecificationViewSet(viewsets.ModelViewSet):
    """Управление характеристиками товара."""
    serializer_class = ProductSpecificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ProductSpecification.objects.filter(product__author=self.request.user)

    def perform_create(self, serializer):
        product_id = self.request.data.get('product')
        product = get_object_or_404(Product, id=product_id, author=self.request.user)
        serializer.save(product=product)


class ProductReviewViewSet(viewsets.ModelViewSet):
    """Отзывы к товарам (создание и чтение)."""
    serializer_class = ProductReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = ProductReview.objects.all().order_by('-created_at')
        product_id = self.request.query_params.get('product')
        if product_id:
            queryset = queryset.filter(product_id=product_id)
        return queryset

    def perform_create(self, serializer):
        product_id = self.request.data.get('product')
        product = get_object_or_404(Product, id=product_id)
        review = serializer.save(author=self.request.user, product=product)
        
        # Пересчитываем средний рейтинг товара
        avg_rating = ProductReview.objects.filter(product=product).aggregate(Avg('rating'))['rating__avg']
        product.rating = round(avg_rating, 1) if avg_rating else 0.0
        product.save(update_fields=['rating'])


class ProductQuestionViewSet(viewsets.ModelViewSet):
    """Вопросы к товарам."""
    serializer_class = ProductQuestionSerializer
    permission_classes = [AllowAny] # Вопросы могут задавать и гости

    def get_queryset(self):
        queryset = ProductQuestion.objects.all().order_by('-created_at')
        product_id = self.request.query_params.get('product')
        if product_id:
            queryset = queryset.filter(product_id=product_id)
        return queryset

    def perform_create(self, serializer):
        product_id = self.request.data.get('product')
        product = get_object_or_404(Product, id=product_id)
        
        # Если авторизован — привязываем юзера, если гость — author=None
        author = self.request.user if self.request.user.is_authenticated else None
        serializer.save(author=author, product=product)