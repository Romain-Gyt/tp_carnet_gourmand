import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Recipe } from '../models/recipe';
import { RecipeService } from '../services/recipes.service';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-recipe-form',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './recipe-form.component.html',
  styleUrl: './recipe-form.component.css',
})
export class RecipeFormComponent implements OnInit {
  private recipeService = inject(RecipeService);
  private userService = inject(UserService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly currentUser = this.userService.currentUser;
  readonly recipe = signal<Recipe | null>(null);

  ngOnInit(): void {
    const nameParam = this.route.snapshot.paramMap.get('name');
    if (nameParam) {
      this.recipeService.getRecipeByName(nameParam).subscribe({
        next: (data) => {
          if (data.author?.trim().toLowerCase() !== this.currentUser()?.trim().toLowerCase()) {
            this.router.navigate(['/']);
            return;
          }
          this.recipe.set(data);
        },
        error: (err) => console.error('Erreur chargement recette :', err),
      });
    }
  }
  onSubmit(event: Event): void {
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);

    const prepRaw = formData.get('prep_time')?.toString().trim();
    const cookRaw = formData.get('cook_time')?.toString().trim();

    const payload: Omit<Recipe, 'id'> = {
      recipe_title: formData.get('recipe_title')?.toString().trim() ?? '',
      description: formData.get('description')?.toString().trim() ?? '',
      category: formData.get('category')?.toString().trim() ?? '',
      cuisine: formData.get('cuisine')?.toString().trim() ?? '',
      course: formData.get('course')?.toString().trim() ?? '',
      diet: formData.get('diet')?.toString().trim() ?? '',
      prep_time: prepRaw ? Number(prepRaw) : null,
      cook_time: cookRaw ? Number(cookRaw) : null,
      ingredients: formData.get('ingredients')?.toString().trim() ?? '',
      instructions: formData.get('instructions')?.toString().trim() ?? '',
      author: formData.get('author')?.toString().trim() ?? '',
      tags: formData.get('tags')?.toString().trim() ?? '',
      url: formData.get('url')?.toString().trim() ?? '',
      record_health: this.recipe()?.record_health ?? 'good',
      vote_count: this.recipe()?.vote_count ?? 0,
      rating: this.recipe()?.rating ?? 0,
    };

    const current = this.recipe();

    if (current) {
      // Mode modification (PUT)
      this.recipeService.updateRecipe(current.recipe_title, payload).subscribe({
        next: () => this.router.navigate(['/']),
        error: (err) => console.error('Erreur modification :', err),
      });
    } else {
      // Mode ajout (POST)
      this.recipeService.addRecipe(payload).subscribe({
        next: () => this.router.navigate(['/']),
        error: (err) => console.error('Erreur ajout :', err),
      });
    }
  }

  onDelete(): void {
    const current = this.recipe();
    if (!current) return;

    this.recipeService.deleteRecipe(current.recipe_title).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => console.error('Erreur suppression :', err),
    });
  }

  onCancel(): void {
    this.router.navigate(['/']);
  }
}
