import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService, LoginRequest } from '../../services/auth';
import { GoogleAuthButtonComponent } from '../../shared/google-auth-button/google-auth-button';

@Component({ standalone: true, selector: 'app-login', imports: [CommonModule, FormsModule, RouterLink, GoogleAuthButtonComponent], templateUrl: './login.html', styleUrls: ['./login.css'] })
export class LoginPage {
  public credentials: LoginRequest = { email: '', password: '' };
  public error = '';
  public isLoading = false;
  public isGoogleLoading = false;
  private authService = inject(AuthService);
  private router = inject(Router);

  public submit(form: NgForm) {
    if (form.invalid) { this.error = 'Please fill out the login form correctly.'; return; }
    this.isLoading = true; this.error = '';
    this.authService.login(this.credentials).pipe(finalize(() => this.isLoading = false)).subscribe({
      next: (resp) => {
        this.navigateByRole(resp.user.role);
      },
      error: (err) => { this.error = err?.error?.message ?? 'Unable to login. Please try again.'; }
    });
  }

  public handleGoogleCredential(idToken: string) {
    this.isGoogleLoading = true;
    this.error = '';

    this.authService.loginWithGoogle(idToken).pipe(finalize(() => this.isGoogleLoading = false)).subscribe({
      next: resp => this.navigateByRole(resp.user.role),
      error: err => { this.error = err?.error?.message ?? 'Unable to sign in with Google. Please try again.'; }
    });
  }

  public handleGoogleUnavailable(message: string) {
    if (!this.error) this.error = message;
  }

  private navigateByRole(role: string) {
    if (role === 'ADMIN') this.router.navigate(['/admin/dashboard']);
    else if (role === 'AIRLINE_STAFF') this.router.navigate(['/airline/dashboard']);
    else this.router.navigate(['/']);
  }
}
