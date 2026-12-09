import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './component-register.html',
  styleUrl: './component-register.css',
})
export class RegisterComponent {
  private userService = inject(UserService);
  private router = inject(Router);

  readonly error = signal<string | null>(null);

  onSubmit(event: Event): void {
    const formData = new FormData(event.target as HTMLFormElement);
    const username = formData.get('username')?.toString().trim() ?? '';
    const password = formData.get('password')?.toString() ?? '';

    this.userService.register(username, password).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) =>
        this.error.set(err.error?.error ?? "Erreur lors de l'inscription"),
    });
  }
}
