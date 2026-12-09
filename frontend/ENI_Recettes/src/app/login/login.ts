import { Component, inject, signal } from '@angular/core';
import { UserService } from '../services/user.service';
import { Router } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class LoginComponent {
  private userService = inject(UserService);
  private router = inject(Router);

  readonly error = signal<string | null>(null);

  onSubmit(event: Event): void {
    const formData = new FormData(event.target as HTMLFormElement);
    const username = formData.get('username')?.toString().trim() ?? '';
    const password = formData.get('password')?.toString() ?? '';

    this.userService.login(username, password).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) =>
        this.error.set(err.error?.error ?? 'Pseudo ou mot de passe incorrect'),
    });
  }
}

