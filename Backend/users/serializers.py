from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import (
    User, Skill, SkillImage, UserAvatar,
    Technology, TechnologyImage,
    Education, EducationImage,
    Experience, ExperienceImage
)
import base64
import uuid
import logging
from django.core.files.base import ContentFile

logger = logging.getLogger(__name__)


# ===== АВТОРИЗАЦИЯ =====
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ('email', 'password', 'display_name', 'username')
        extra_kwargs = {'username': {'required': False}}

    def create(self, validated_data):
        if 'username' not in validated_data or not validated_data['username']:
            validated_data['username'] = validated_data['email'].split('@')[0]
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            username=validated_data['username'],
            display_name=validated_data.get('display_name', '')
        )
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(email=data['email'], password=data['password'])
        if not user:
            raise serializers.ValidationError("Неверный email или пароль.")
        return {'user': user}


# ===== ПОЛЬЗОВАТЕЛЬ =====
class UserListSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'display_name', 'company', 'followers', 'rating', 'avatar')


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'display_name', 'company', 'avatar')


class UserAvatarSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserAvatar
        fields = ('id', 'image', 'uploaded_at', 'is_primary')


class AvatarUploadSerializer(serializers.Serializer):
    image = serializers.ImageField()

    def update(self, instance, validated_data):
        instance.avatar = validated_data.get('image', instance.avatar)
        instance.save()
        return instance


# ===== НАВЫКИ =====
class SkillSerializer(serializers.ModelSerializer):
    images = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        allow_empty=True,
        write_only=True
    )

    class Meta:
        model = Skill
        fields = ('id', 'name', 'level', 'description', 'images')

    def create(self, validated_data):
        images_data = validated_data.pop('images', [])
        skill = Skill.objects.create(**validated_data)
        self._save_images(skill, images_data)
        return skill

    def update(self, instance, validated_data):
        images_data = validated_data.pop('images', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if images_data is not None:
            self._sync_images(instance, images_data)

        return instance

    def _sync_images(self, skill, images_data):
        existing_images = {img.image.url: img for img in skill.skill_images.all()}
        new_urls = []
        new_base64 = []

        for item in images_data:
            if item.startswith('data:image'):
                new_base64.append(item)
            else:
                if item in existing_images:
                    new_urls.append(item)

        urls_to_keep = set(new_urls)
        for img in skill.skill_images.all():
            if img.image.url not in urls_to_keep:
                try:
                    img.image.delete(save=False)
                except Exception:
                    pass
                img.delete()

        self._save_images(skill, new_base64)

    def _save_images(self, skill, images_data):
        for base64_str in images_data:
            if not base64_str or not base64_str.startswith('data:image'):
                continue
            try:
                format, imgstr = base64_str.split(';base64,')
                ext = format.split('/')[-1]
                filename = f"{uuid.uuid4()}.{ext}"
                data = ContentFile(base64.b64decode(imgstr), name=filename)
                SkillImage.objects.create(skill=skill, image=data)
            except Exception as e:
                logger.error(f"Ошибка сохранения изображения навыка: {e}")

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        ret['images'] = [img.image.url for img in instance.skill_images.all()]
        return ret


# ===== ТЕХНОЛОГИИ =====
class TechnologySerializer(serializers.ModelSerializer):
    images = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        allow_empty=True,
        write_only=True
    )
    base_technology_name = serializers.CharField(
        source='base_technology.name',
        read_only=True,
        default=None
    )

    class Meta:
        model = Technology
        fields = (
            'id', 'user', 'base_technology', 'base_technology_name',
            'name', 'level', 'description', 'implementations', 'images'
        )
        read_only_fields = ('user',)

    def create(self, validated_data):
        images_data = validated_data.pop('images', [])
        technology = Technology.objects.create(**validated_data)
        self._save_images(technology, images_data)
        return technology

    def update(self, instance, validated_data):
        images_data = validated_data.pop('images', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if images_data is not None:
            self._sync_images(instance, images_data)

        return instance

    def _sync_images(self, technology, images_data):
        existing_images = {img.image.url: img for img in technology.technology_images.all()}
        new_urls = []
        new_base64 = []

        for item in images_data:
            if item.startswith('data:image'):
                new_base64.append(item)
            else:
                if item in existing_images:
                    new_urls.append(item)

        urls_to_keep = set(new_urls)
        for img in technology.technology_images.all():
            if img.image.url not in urls_to_keep:
                try:
                    img.image.delete(save=False)
                except Exception:
                    pass
                img.delete()

        self._save_images(technology, new_base64)

    def _save_images(self, technology, images_data):
        for base64_str in images_data:
            if not base64_str or not base64_str.startswith('data:image'):
                continue
            try:
                format, imgstr = base64_str.split(';base64,')
                ext = format.split('/')[-1]
                filename = f"{uuid.uuid4()}.{ext}"
                data = ContentFile(base64.b64decode(imgstr), name=filename)
                TechnologyImage.objects.create(technology=technology, image=data)
            except Exception as e:
                logger.error(f"Ошибка сохранения изображения технологии: {e}")

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        ret['images'] = [img.image.url for img in instance.technology_images.all()]
        return ret


# ===== ОБРАЗОВАНИЕ =====
class EducationSerializer(serializers.ModelSerializer):
    images = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        allow_empty=True,
        write_only=True
    )
    base_institution_name = serializers.CharField(
        source='base_institution.name',
        read_only=True,
        default=None
    )
    base_specialty_name = serializers.CharField(
        source='base_specialty.name',
        read_only=True,
        default=None
    )

    class Meta:
        model = Education
        fields = (
            'id', 'user',
            'base_institution', 'base_institution_name',
            'base_specialty', 'base_specialty_name',
            'specialty', 'start_date', 'end_date',
            'institution', 'description', 'images'
        )
        read_only_fields = ('user',)

    def create(self, validated_data):
        images_data = validated_data.pop('images', [])
        education = Education.objects.create(**validated_data)
        self._save_images(education, images_data)
        return education

    def update(self, instance, validated_data):
        images_data = validated_data.pop('images', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if images_data is not None:
            self._sync_images(instance, images_data)

        return instance

    def _sync_images(self, education, images_data):
        existing_images = {img.image.url: img for img in education.education_images.all()}
        new_urls = []
        new_base64 = []

        for item in images_data:
            if item.startswith('data:image'):
                new_base64.append(item)
            else:
                if item in existing_images:
                    new_urls.append(item)

        urls_to_keep = set(new_urls)
        for img in education.education_images.all():
            if img.image.url not in urls_to_keep:
                try:
                    img.image.delete(save=False)
                except Exception:
                    pass
                img.delete()

        self._save_images(education, new_base64)

    def _save_images(self, education, images_data):
        for base64_str in images_data:
            if not base64_str or not base64_str.startswith('data:image'):
                continue
            try:
                format, imgstr = base64_str.split(';base64,')
                ext = format.split('/')[-1]
                filename = f"{uuid.uuid4()}.{ext}"
                data = ContentFile(base64.b64decode(imgstr), name=filename)
                EducationImage.objects.create(education=education, image=data)
            except Exception as e:
                logger.error(f"Ошибка сохранения изображения образования: {e}")

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        ret['images'] = [img.image.url for img in instance.education_images.all()]
        return ret


# ===== ОПЫТ РАБОТЫ =====
class ExperienceSerializer(serializers.ModelSerializer):
    images = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        allow_empty=True,
        write_only=True
    )
    base_position_name = serializers.CharField(
        source='base_position.name',
        read_only=True,
        default=None
    )
    base_company_name = serializers.CharField(
        source='base_company.name',
        read_only=True,
        default=None
    )

    class Meta:
        model = Experience
        fields = (
            'id', 'user',
            'base_position', 'base_position_name',
            'base_company', 'base_company_name',
            'company', 'position',
            'start_date', 'end_date', 'is_current',
            'description', 'images'
        )
        read_only_fields = ('user',)

    def create(self, validated_data):
        images_data = validated_data.pop('images', [])
        experience = Experience.objects.create(**validated_data)
        self._save_images(experience, images_data)
        return experience

    def update(self, instance, validated_data):
        images_data = validated_data.pop('images', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if images_data is not None:
            self._sync_images(instance, images_data)

        return instance

    def _sync_images(self, experience, images_data):
        existing_images = {img.image.url: img for img in experience.experience_images.all()}
        new_urls = []
        new_base64 = []

        for item in images_data:
            if item.startswith('data:image'):
                new_base64.append(item)
            else:
                if item in existing_images:
                    new_urls.append(item)

        urls_to_keep = set(new_urls)
        for img in experience.experience_images.all():
            if img.image.url not in urls_to_keep:
                try:
                    img.image.delete(save=False)
                except Exception:
                    pass
                img.delete()

        self._save_images(experience, new_base64)

    def _save_images(self, experience, images_data):
        for base64_str in images_data:
            if not base64_str or not base64_str.startswith('data:image'):
                continue
            try:
                format, imgstr = base64_str.split(';base64,')
                ext = format.split('/')[-1]
                filename = f"{uuid.uuid4()}.{ext}"
                data = ContentFile(base64.b64decode(imgstr), name=filename)
                ExperienceImage.objects.create(experience=experience, image=data)
            except Exception as e:
                logger.error(f"Ошибка сохранения изображения опыта: {e}")

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        ret['images'] = [img.image.url for img in instance.experience_images.all()]
        return ret


# ===== ПУБЛИЧНЫЙ ПРОФИЛЬ =====
class UserPublicProfileSerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)
    technologies = TechnologySerializer(many=True, read_only=True)
    educations = EducationSerializer(many=True, read_only=True)
    experiences = ExperienceSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = (
            'id', 'display_name', 'email', 'company',
            'followers', 'rating', 'avatar',
            'skills', 'technologies', 'educations', 'experiences',
        )