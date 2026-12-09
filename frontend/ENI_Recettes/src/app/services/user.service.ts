import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, switchMap, tap } from 'rxjs';
import { ApiService } from './api.service';
import { environment } from '../environnement/environnement';

export interface TokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private api = inject(ApiService);
  private readonly clientId = environment.clientId;
  private readonly formHeaders = new HttpHeaders({
    'Content-Type': 'application/x-www-form-urlencoded',
  });

  private readonly _token = signal<string | null>(localStorage.getItem('access_token'));
  readonly currentUser = signal<string | null>(
    localStorage.getItem('access_token') ? localStorage.getItem('author') : null
  );

  // Vrai uniquement si un token OAuth2 ET un utilisateur sont présents
  readonly isAuthenticated = computed(() => !!this._token() && !!this.currentUser());

  getAccessToken(): string | null {
    return this._token();
  }

  register(username: string, password: string): Observable<TokenResponse> {
    return this.api
      .post<{ username: string }>('register/', { username, password })
      .pipe(switchMap(() => this.login(username, password)));
  }

  login(username: string, password: string): Observable<TokenResponse> {
    const body = new HttpParams()
      .set('grant_type', 'password')
      .set('username', username)
      .set('password', password)
      .set('client_id', this.clientId);

    return this.api
      .post<TokenResponse>('token/', body.toString(), { headers: this.formHeaders })
      .pipe(
        tap((tokens) => {
          localStorage.setItem('access_token', tokens.access_token);
          this._token.set(tokens.access_token);
          this.setUser(username);
        })
      );
  }

  logout(): void {
    const token = this.getAccessToken();
    if (token) {
      const body = new HttpParams()
        .set('token', token)
        .set('client_id', this.clientId);

      this.api
        .post('revoke_token/', body.toString(), { headers: this.formHeaders })
        .subscribe();
    }

    localStorage.removeItem('access_token');
    localStorage.removeItem('author');
    this._token.set(null);
    this.currentUser.set(null);
  }

  private setUser(name: string): void {
    localStorage.setItem('author', name);
    this.currentUser.set(name);
  }
}
