from django.contrib.auth.models import User
from django.http import StreamingHttpResponse
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from .models import Recipe
from .serializers import RecipeSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    username = (request.data.get('username') or '').strip()
    password = request.data.get('password') or ''

    if not username or not password:
        return Response({'error': 'Pseudo et mot de passe requis'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Ce pseudo est déjà pris'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, password=password)
    return Response({'username': user.username}, status=status.HTTP_201_CREATED)


class RecipeListCreateView(generics.ListCreateAPIView):
    queryset = Recipe.objects.all().order_by('id')
    serializer_class = RecipeSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]



class RecipeDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Recipe.objects.all().order_by('id')
    serializer_class = RecipeSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    lookup_field = 'recipe_title'
    lookup_url_kwarg = 'name'


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def vote_recipe(request, name):
    try:
        recipe = Recipe.objects.get(recipe_title=name)
    except Recipe.DoesNotExist:
        return Response({'error': 'Recette introuvable'}, status=status.HTTP_404_NOT_FOUND)

    try:
        score = float(request.data.get('rating', 0))
    except (TypeError, ValueError):
        return Response({'error': 'Note invalide'}, status=status.HTTP_400_BAD_REQUEST)

    if not (1 <= score <= 5):
        return Response({'error': 'La note doit être entre 1 et 5'}, status=status.HTTP_400_BAD_REQUEST)

    total = (recipe.rating * recipe.vote_count) + score
    recipe.vote_count += 1
    recipe.rating = round(total / recipe.vote_count, 2)
    recipe.save()

    return Response({
        'rating': recipe.rating,
        'vote_count': recipe.vote_count,
    })


def export_recipes_csv(request):
    recipes = Recipe.objects.all()

    def recipe_generator():
        yield (
            "ID;Titre;URL;Record Health;Nombre de votes;Note;Description;"
            "Cuisine;Plat;Régime;Temps de préparation;Temps de cuisson;"
            "Ingrédients;Instructions;Auteur;Tags;Catégorie\n"
        )
        for r in recipes:
            desc = (r.description or "").replace("\n", " ").replace(";", ",")
            ingr = (r.ingredients or "").replace("\n", " ").replace(";", ",")
            inst = (r.instructions or "").replace("\n", " ").replace(";", ",")
            tags = (r.tags or "").replace("\n", " ").replace(";", ",")

            yield (
                f"{r.id};{r.recipe_title};{r.url};{r.record_health};"
                f"{r.vote_count};{r.rating};{desc};{r.cuisine};{r.course};"
                f"{r.diet};{r.prep_time};{r.cook_time};{ingr};{inst};"
                f"{r.author};{tags};{r.category}\n"
            )

    response = StreamingHttpResponse(recipe_generator(), content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="recipes.csv"'
    return response