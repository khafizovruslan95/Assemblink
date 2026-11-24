from django.contrib import admin
from .models import (
    Product, ProductImage, ProductModelFile, ProductSpecification,
    ProductReview, ProductReviewImage, ProductQuestion
)


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class ProductModelFileInline(admin.TabularInline):
    model = ProductModelFile
    extra = 1


class ProductSpecificationInline(admin.TabularInline):
    model = ProductSpecification
    extra = 1


class ProductReviewImageInline(admin.TabularInline):
    model = ProductReviewImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('article', 'title', 'price', 'author', 'rating', 'is_active', 'created_at')
    list_filter = ('is_active', 'brand', 'technologies')
    search_fields = ('title', 'description', 'article')
    
    # Добавили ProductModelFileInline
    inlines = [
        ProductImageInline,
        ProductModelFileInline,
        ProductSpecificationInline,
    ]
    
    readonly_fields = ('article', 'rating', 'views', 'created_at')
    filter_horizontal = ('technologies',)


@admin.register(ProductReview)
class ProductReviewAdmin(admin.ModelAdmin):
    list_display = ('id', 'product', 'author', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')
    search_fields = ('text',)
    inlines = [ProductReviewImageInline]


@admin.register(ProductQuestion)
class ProductQuestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'product', 'author', 'question_text', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('question_text', 'answer_text')


# Регистрируем файлы отдельно, чтобы их можно было искать в общем списке
@admin.register(ProductModelFile)
class ProductModelFileAdmin(admin.ModelAdmin):
    list_display = ('id', 'product', 'file', 'format', 'uploaded_at')
    list_filter = ('format', 'uploaded_at')
    search_fields = ('product__title', 'product__article')