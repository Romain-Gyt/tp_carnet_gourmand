import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BASE_API, OAUTH_URL } from './api';

export interface RequestOptions {
  headers?: HttpHeaders | Record<string, string>;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private readonly defaultBaseUrl = BASE_API;

  private buildUrl(endpoint: string): string {
    const isOAuth = endpoint.startsWith('token') || endpoint.startsWith('revoke_token');
    const baseUrl = isOAuth ? OAUTH_URL : this.defaultBaseUrl;
    return `${baseUrl}/${endpoint}`;
  }

  get<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.http.get<T>(this.buildUrl(endpoint), { headers: options?.headers });
  }

  post<T>(endpoint: string, body: unknown = {}, options?: RequestOptions): Observable<T> {
    return this.http.post<T>(this.buildUrl(endpoint), body, { headers: options?.headers });
  }

  put<T>(endpoint: string, body: unknown, options?: RequestOptions): Observable<T> {
    return this.http.put<T>(this.buildUrl(endpoint), body, { headers: options?.headers });
  }

  delete<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.http.delete<T>(this.buildUrl(endpoint), { headers: options?.headers });
  }
}
