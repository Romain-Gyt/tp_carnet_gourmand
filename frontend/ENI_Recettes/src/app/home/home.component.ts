import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '../models/recipe';
import { RecipeService } from '../services/recipes.service';
import { UserService } from '../services/user.service';
import { PaginatedRecipes } from '../type/PaginatedRecipes';

const EMOJI: Record<string, string> = {
  Entrée: '🥗',
  Plat: '🍲',
  Dessert: '🍰',
  Boisson: '🍹',
};

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private recipeService = inject(RecipeService);
  private userService = inject(UserService);

  readonly currentUser = this.userService.currentUser;
  readonly isAuthenticated = this.userService.isAuthenticated;
  readonly recipes = signal<Recipe[]>([]);
  readonly currentPage = signal<number>(1);
  readonly totalCount = signal<number>(0);
  readonly hasNext = signal<boolean>(false);
  readonly hasPrevious = signal<boolean>(false);


  ngOnInit(): void {
   this.loadRecipes(1);
  }

  loadRecipes(page: number): void {
    this.recipeService.getAllRecipes(page).subscribe({
      next: (res: PaginatedRecipes) => {
        this.recipes.set(res.results);
        this.totalCount.set(res.count);
        this.hasNext.set(res.next !== null);
        this.hasPrevious.set(res.previous !== null);
        this.currentPage.set(page);
      },
      error: (err) => console.error('Erreur chargement recettes :', err),
    });
  }

  nextPage(): void {
    if (this.hasNext()) {
      this.loadRecipes(this.currentPage() + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevPage(): void {
    if (this.hasPrevious()) {
      this.loadRecipes(this.currentPage() - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  readonly query = signal('');

  private readonly sorted = computed(() =>
    [...this.recipes()].sort((a, b) => b.rating - a.rating)
  );

  readonly isSearching = computed(() => this.query().trim().length > 0);

  readonly featured = computed(() => this.sorted().slice(0, 3));

  readonly others = computed(() => {
    const term = this.normalize(this.query());
    const allSorted = this.sorted();

    if (!term) {
      return allSorted.slice(3,23);
    }
    return allSorted
      .filter((recipe) => this.normalize(recipe.recipe_title).includes(term))
  });

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  canEdit(recipe: Recipe): boolean {
    const user = this.currentUser();
    return (
      this.isAuthenticated() &&
      !!user &&
      (recipe.author ?? '').trim().toLowerCase() === user.trim().toLowerCase()
    );
  }

  onVote(recipe: Recipe, rating: number): void {
    this.recipeService.voteRecipe(recipe.recipe_title, rating).subscribe({
      next: (updated) => {
        this.recipes.update((list) =>
          list.map((r) =>
            r.id === recipe.id
              ? { ...r, rating: updated.rating, vote_count: updated.vote_count }
              : r
          )
        );
      },
      error: (err) => console.error('Erreur vote :', err),
    });
  }

  clear(): void {
    this.query.set('');
  }

  emoji(recipe: Recipe): string {
    return EMOJI[recipe.category] ?? '🍽️';
  }

  totalTime(recipe: Recipe): number {
    return (recipe.prep_time ?? 0) + (recipe.cook_time ?? 0);
  }

  stars(recipe: Recipe): string {
    const full = Math.round(recipe.rating);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
  }

  private normalize(text: string): string {
    return text.normalize('NFD').replace(/œ/gi, 'oe').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  formatRating(rating: number): string {
    return Number(rating).toFixed(1);
  }

  logout(): void {
    this.userService.logout();
  }
}
