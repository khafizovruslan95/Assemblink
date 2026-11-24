from rest_framework import serializers
from .models import (
    Product, ProductImage, ProductModelFile, ProductSpecification,
    ProductReview, ProductReviewImage, ProductQuestion
)

# ===== ВСПОМОГАТЕЛЬНЫЕ СЕРИАЛИЗАТОРЫ =====
class AuthorShortSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    display_name = serializers.CharField(read_only=True)
    avatar = serializers.ImageField(read_only=True)


# ===== ИЗОБРАЖЕНИЯ, ФАЙЛЫ И ХАРАКТЕРИСТИКИ =====
class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image', 'is_main', 'uploaded_at')


class ProductModelFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductModelFile
        fields = ('id', 'file', 'format', 'uploaded_at')


class ProductSpecificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductSpecification
        fields = ('id', 'name', 'value')


class ProductReviewImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductReviewImage
        fields = ('id', 'image')


# ===== ОТЗЫВЫ =====
class ProductReviewSerializer(serializers.ModelSerializer):
    author = AuthorShortSerializer(read_only=True)
    images = ProductReviewImageSerializer(many=True, read_only=True)

    class Meta:
        model = ProductReview
        fields = ('id', 'author', 'text', 'rating', 'created_at', 'images')
        read_only_fields = ('author', 'created_at')


# ===== ВОПРОСЫ =====
class ProductQuestionSerializer(serializers.ModelSerializer):
    author = AuthorShortSerializer(read_only=True)

    class Meta:
        model = ProductQuestion
        fields = ('id', 'author', 'question_text', 'answer_text', 'created_at')
        read_only_fields = ('author', 'created_at', 'answer_text')


# ===== ТОВАР (КРАТКИЙ СПИСОК) =====
class ProductListSerializer(serializers.ModelSerializer):
    main_image = serializers.SerializerMethodField()
    author_name = serializers.CharField(source='author.display_name', read_only=True)
    author_id = serializers.IntegerField(source='author.id', read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'article', 'title', 'price', 'rating', 'views', 'created_at', 
            'main_image', 'author_name', 'author_id'
        )

    def get_main_image(self, obj):
        main_img = obj.images.filter(is_main=True).first()
        if not main_img:
            main_img = obj.images.first()
        return main_img.image.url if main_img else None


# ===== ТОВАР (ПОЛНАЯ КАРТОЧКА) =====
class ProductDetailSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    model_files = ProductModelFileSerializer(many=True, read_only=True) # <-- Добавили файлы
    specifications = ProductSpecificationSerializer(many=True, read_only=True)
    reviews = ProductReviewSerializer(many=True, read_only=True)
    questions = ProductQuestionSerializer(many=True, read_only=True)
    author = AuthorShortSerializer(read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    technology_names = serializers.StringRelatedField(source='technologies', many=True, read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'article', 'title', 'description', 'price', 'rating', 'views', 'created_at',
            'author', 'brand_name', 'technology_names',
            'images', 'model_files', 'specifications', 'reviews', 'questions'
        )


# ===== СОЗДАНИЕ/ОБНОВЛЕНИЕ ТОВАРА =====
class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ('title', 'description', 'price', 'brand', 'technologies')