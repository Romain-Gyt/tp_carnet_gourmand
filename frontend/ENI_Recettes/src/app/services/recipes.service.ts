import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { Recipe } from '../models/recipe';
import { PaginatedRecipes } from '../type/PaginatedRecipes';

@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  private api = inject(ApiService);
  private readonly endpoint = 'recipes';

  getAllRecipes(page = 1): Observable<PaginatedRecipes> {
    return this.api
      .get<PaginatedRecipes>(`${this.endpoint}/?page=${page}`)
  }

  getRecipeByName(name: string): Observable<Recipe> {
    return this.api.get<Recipe>(`${this.endpoint}/${encodeURIComponent(name)}`);
  }

  addRecipe(recipe: Omit<Recipe, 'id'>): Observable<unknown> {
    return this.api.post(`${this.endpoint}/add/`, recipe);
  }

  updateRecipe(name: string, recipe: Partial<Recipe>): Observable<unknown> {
    return this.api.put(
      `${this.endpoint}/${encodeURIComponent(name)}/update/`,
      recipe
    );
  }

  voteRecipe(name: string, rating: number): Observable<{ rating: number; vote_count: number }> {
    return this.api.post<{ rating: number; vote_count: number }>(
      `${this.endpoint}/${encodeURIComponent(name)}/vote/`,
      { rating}
    );
  }

  deleteRecipe(name: string): Observable<unknown> {
    return this.api.delete(
      `${this.endpoint}/${encodeURIComponent(name)}/delete/`
    );
  }
}
