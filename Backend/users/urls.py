from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    RegisterView, LoginView, UserListView, SkillViewSet,
    MeView, AvatarListView, AvatarDetailView, AvatarUploadView, SetPrimaryAvatarView,
    TechnologyViewSet, EducationViewSet, ExperienceViewSet, UserPublicProfileView
)

router = DefaultRouter()
router.register(r'skills', SkillViewSet, basename='skill')
router.register(r'technologies', TechnologyViewSet, basename='technology')
router.register(r'educations', EducationViewSet, basename='education')
router.register(r'experiences', ExperienceViewSet, basename='experience')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('users/', UserListView.as_view(), name='user-list'),
    path('users/<int:pk>/profile/', UserPublicProfileView.as_view(), name='user-public-profile'),
    path('me/', MeView.as_view(), name='me'),
    path('avatars/', AvatarListView.as_view(), name='avatar-list'),
    path('avatars/<int:pk>/', AvatarDetailView.as_view(), name='avatar-detail'),
    path('avatars/<int:pk>/set_primary/', SetPrimaryAvatarView.as_view(), name='avatar-set-primary'),
    path('avatar/', AvatarUploadView.as_view(), name='avatar-upload'),
    path('', include(router.urls)),
]