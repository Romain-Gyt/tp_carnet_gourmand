import { Recipe } from '../models/recipe';

export interface PaginatedRecipes {
  count: number;
  next: string | null;
  previous: string | null;
  results: Recipe[];
}
