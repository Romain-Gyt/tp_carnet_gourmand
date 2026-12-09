from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register_view, name='register'),
    path('recipes/', views.RecipeListCreateView.as_view(), name='recipe-list-create'),
    path('recipes/<str:name>/', views.RecipeDetailView.as_view(), name='recipe-detail'),
    path('recipes/<str:name>/vote/', views.vote_recipe, name='recipe-vote'),
    path('recipes/export/csv/', views.export_recipes_csv, name='recipe-export-csv'),
]