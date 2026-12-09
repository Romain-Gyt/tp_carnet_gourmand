import csv
from .models import Recipe

FIELDS = [
    'recipe_title', 'url', 'record_health', 'vote_count', 'rating', 'description',
    'cuisine', 'course', 'diet', 'prep_time', 'cook_time', 'ingredients',
    'instructions', 'author', 'tags', 'category',
]
