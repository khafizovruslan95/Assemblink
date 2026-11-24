from rest_framework import generics, status, viewsets
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth import login
from django.shortcuts import get_object_or_404
from .serializers import (
    RegisterSerializer, LoginSerializer, UserListSerializer,
    SkillSerializer, UserProfileSerializer, UserAvatarSerializer,
    AvatarUploadSerializer, TechnologySerializer, EducationSerializer,
    ExperienceSerializer, UserPublicProfileSerializer
)
from .models import (
    User, Skill, UserAvatar, Technology, Education, Experience
)
import os


# ===== АВТОРИЗАЦИЯ =====
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {
                "email": user.email,
                "display_name": user.display_name or user.username,
                "id": user.id,
            },
            status=status.HTTP_201_CREATED
        )


class LoginView(generics.GenericAPIView):
    serializer_class = LoginSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        login(request, user)
        return Response({
            'id': user.id,
            'email': user.email,
            'display_name': user.display_name or user.username,
            'avatar': user.avatar.url if user.avatar else None,
        }, status=status.HTTP_200_OK)


class UserListView(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UserListSerializer


class MeView(generics.RetrieveAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


# ===== ПУБЛИЧНЫЙ ПРОФИЛЬ =====
class UserPublicProfileView(generics.RetrieveAPIView):
    """
    Возвращает публичные данные любого пользователя по его id
    вместе с его навыками, технологиями, образованием и опытом.
    Доступен без авторизации.
    """
    serializer_class = UserPublicProfileSerializer
    permission_classes = [AllowAny]
    queryset = User.objects.all()

    def get_object(self):
        user_id = self.kwargs.get('pk')
        return get_object_or_404(User, id=user_id, is_active=True)


# ===== АВАТАРЫ =====
class AvatarListView(generics.ListCreateAPIView):
    serializer_class = UserAvatarSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return UserAvatar.objects.filter(user=self.request.user).order_by('-uploaded_at')

    def perform_create(self, serializer):
        user = self.request.user
        UserAvatar.objects.filter(user=user).update(is_primary=False)
        avatar = serializer.save(user=user, is_primary=True)
        user.avatar = avatar.image
        user.save()
        return avatar


class AvatarDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UserAvatarSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserAvatar.objects.filter(user=self.request.user)

    def perform_destroy(self, instance):
        if instance.image and os.path.exists(instance.image.path):
            try:
                os.remove(instance.image.path)
            except Exception:
                pass
        user = self.request.user
        if user.avatar == instance.image:
            other = UserAvatar.objects.filter(user=user).exclude(id=instance.id).first()
            if other:
                other.is_primary = True
                other.save()
                user.avatar = other.image
                user.save()
            else:
                user.avatar = None
                user.save()
        instance.delete()


class AvatarUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = AvatarUploadSerializer(data=request.data)
        if serializer.is_valid():
            user = request.user
            UserAvatar.objects.filter(user=user).update(is_primary=False)
            new_avatar = UserAvatar.objects.create(
                user=user,
                image=serializer.validated_data['image'],
                is_primary=True
            )
            user.avatar = new_avatar.image
            user.save()
            return Response({
                'id': new_avatar.id,
                'image': new_avatar.image.url,
                'is_primary': True,
                'uploaded_at': new_avatar.uploaded_at,
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        user = request.user
        avatars = UserAvatar.objects.filter(user=user)
        for avatar in avatars:
            if avatar.image and os.path.exists(avatar.image.path):
                try:
                    os.remove(avatar.image.path)
                except Exception:
                    pass
            avatar.delete()
        user.avatar = None
        user.save()
        return Response({'detail': 'Все аватары удалены'}, status=status.HTTP_204_NO_CONTENT)


class SetPrimaryAvatarView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            avatar = UserAvatar.objects.get(id=pk, user=request.user)
        except UserAvatar.DoesNotExist:
            return Response({'detail': 'Аватар не найден'}, status=status.HTTP_404_NOT_FOUND)
        UserAvatar.objects.filter(user=request.user).update(is_primary=False)
        avatar.is_primary = True
        avatar.save()
        request.user.avatar = avatar.image
        request.user.save()
        return Response({'detail': 'Основной аватар обновлён'})


# ===== НАВЫКИ =====
class SkillViewSet(viewsets.ModelViewSet):
    serializer_class = SkillSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Skill.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# ===== ТЕХНОЛОГИИ =====
class TechnologyViewSet(viewsets.ModelViewSet):
    serializer_class = TechnologySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Technology.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# ===== ОБРАЗОВАНИЕ =====
class EducationViewSet(viewsets.ModelViewSet):
    serializer_class = EducationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Education.objects.filter(user=self.request.user).order_by('-start_date')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# ===== ОПЫТ РАБОТЫ =====
class ExperienceViewSet(viewsets.ModelViewSet):
    serializer_class = ExperienceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Сначала текущая работа (is_current=True), потом по убыванию start_date
        return Experience.objects.filter(user=self.request.user).order_by('-is_current', '-start_date')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)