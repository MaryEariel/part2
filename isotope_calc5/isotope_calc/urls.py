from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from calculator.api_views import IsotopeViewSet, CalculationOrderViewSet, CalculationItemViewSet, UserViewSet, login_view, logout_view
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi

# Создаем router для API
router = DefaultRouter()
router.register(r'isotopes', IsotopeViewSet)
router.register(r'orders', CalculationOrderViewSet)
router.register(r'order-items', CalculationItemViewSet)
router.register(r'users', UserViewSet, basename='user')

# Swagger схема
schema_view = get_schema_view(
   openapi.Info(
      title="Isotope Calculator API",
      default_version='v1',
      description="API для расчета периода полураспада радиоактивных изотопов",
      terms_of_service="https://www.google.com/policies/terms/",
      contact=openapi.Contact(email="admin@isotope.com"),
      license=openapi.License(name="BSD License"),
   ),
   public=True,
   permission_classes=(permissions.AllowAny,),
)

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Swagger URLs
    path('swagger<format>/', schema_view.without_ui(cache_timeout=0), name='schema-json'),
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
    
    # Аутентификация
    path('api/login/', login_view, name='api_login'),
    path('api/logout/', logout_view, name='api_logout'),
    
    # API URLs
    path('api/', include(router.urls)),
    
    # DRF auth URLs для Swagger
    path('api-auth/', include('rest_framework.urls', namespace='rest_framework')),
]