import os
import uuid
import shutil
from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


# ===== ФУНКЦИИ ДЛЯ ГЕНЕРАЦИИ ПУТЕЙ =====
def get_product_image_path(instance, filename):
    """Путь для картинок: Media/Product/3D_models/ART-XXXX/img/имя_файла"""
    article = instance.product.article or 'temp'
    return f'Product/3D_models/{article}/img/{filename}'

def get_product_file_path(instance, filename):
    """Путь для 3D-файлов: Media/Product/3D_models/ART-XXXX/files/имя_файла"""
    article = instance.product.article or 'temp'
    return f'Product/3D_models/{article}/files/{filename}'


class Product(models.Model):
    """Модель товара (3D-модели)."""
    article = models.CharField(
        max_length=50, 
        unique=True, 
        blank=True, 
        verbose_name='Артикул',
        help_text='Генерируется автоматически'
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='products',
        verbose_name='Автор (продавец)'
    )
    title = models.CharField(max_length=255, verbose_name='Название')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Цена')
    
    # Связи со справочниками из basic_settings
    brand = models.ForeignKey(
        'basic_settings.BaseCompany',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='products',
        verbose_name='Бренд/Производитель'
    )
    technologies = models.ManyToManyField(
        'basic_settings.BaseTechnology',
        blank=True,
        related_name='products',
        verbose_name='Технологии'
    )

    rating = models.FloatField(default=0.0, verbose_name='Рейтинг')
    views = models.PositiveIntegerField(default=0, verbose_name='Просмотры')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата публикации')

    class Meta:
        verbose_name = 'Товар'
        verbose_name_plural = 'Товары'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.article})"

    def save(self, *args, **kwargs):
        if not self.article:
            self.article = f"ART-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        # Физически удаляем всю папку с артикулом
        folder_path = os.path.join(settings.MEDIA_ROOT, f'Product/3D_models/{self.article}')
        if os.path.exists(folder_path):
            try:
                shutil.rmtree(folder_path)
            except Exception as e:
                print(f"Ошибка при удалении папки {folder_path}: {e}")
        
        super().delete(*args, **kwargs)


class ProductImage(models.Model):
    """Галерея изображений товара."""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to=get_product_image_path, verbose_name='Изображение')
    is_main = models.BooleanField(default=False, verbose_name='Главное фото')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Изображение товара'
        verbose_name_plural = 'Изображения товаров'

    def __str__(self):
        return f"Фото для {self.product.title}"

    def delete(self, *args, **kwargs):
        if self.image and os.path.exists(self.image.path):
            try:
                os.remove(self.image.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)


class ProductModelFile(models.Model):
    """Файлы 3D-моделей (STL, OBJ и т.д.)."""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='model_files')
    file = models.FileField(upload_to=get_product_file_path, verbose_name='3D файл')
    format = models.CharField(max_length=50, blank=True, null=True, verbose_name='Формат (STL, OBJ...)')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Файл 3D-модели'
        verbose_name_plural = 'Файлы 3D-моделей'

    def __str__(self):
        return f"Файл для {self.product.title}"

    def delete(self, *args, **kwargs):
        if self.file and os.path.exists(self.file.path):
            try:
                os.remove(self.file.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)


class ProductSpecification(models.Model):
    """Характеристики товара."""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='specifications')
    name = models.CharField(max_length=255, verbose_name='Характеристика')
    value = models.CharField(max_length=500, verbose_name='Значение')

    class Meta:
        verbose_name = 'Характеристика товара'
        verbose_name_plural = 'Характеристики товаров'

    def __str__(self):
        return f"{self.name}: {self.value}"


class ProductReview(models.Model):
    """Отзывы на товар."""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='product_reviews',
        verbose_name='Автор отзыва'
    )
    text = models.TextField(verbose_name='Текст отзыва')
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        verbose_name='Оценка (1-5)'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата')

    class Meta:
        verbose_name = 'Отзыв'
        verbose_name_plural = 'Отзывы'
        ordering = ['-created_at']

    def __str__(self):
        return f"Отзыв от {self.author.email} на {self.product.title}"

    def delete(self, *args, **kwargs):
        for img in self.images.all():
            img.delete()
        super().delete(*args, **kwargs)


class ProductReviewImage(models.Model):
    """Фотографии к отзывам."""
    review = models.ForeignKey(ProductReview, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='reviews/', verbose_name='Изображение')

    class Meta:
        verbose_name = 'Изображение отзыва'
        verbose_name_plural = 'Изображения отзывов'

    def delete(self, *args, **kwargs):
        if self.image and os.path.exists(self.image.path):
            try:
                os.remove(self.image.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)


class ProductQuestion(models.Model):
    """Вопросы по товару."""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='questions')
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='product_questions',
        verbose_name='Автор вопроса'
    )
    question_text = models.TextField(verbose_name='Вопрос')
    answer_text = models.TextField(blank=True, null=True, verbose_name='Ответ')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата')

    class Meta:
        verbose_name = 'Вопрос'
        verbose_name_plural = 'Вопросы'
        ordering = ['-created_at']

    def __str__(self):
        return f"Вопрос к {self.product.title}"