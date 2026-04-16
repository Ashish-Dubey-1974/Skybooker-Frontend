import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService, RegisterRequest } from '../../services/auth';
import { GoogleAuthButtonComponent } from '../../shared/google-auth-button/google-auth-button';

@Component({
  standalone: true,
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink, GoogleAuthButtonComponent],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class RegisterPage {
  public registerData: RegisterRequest = {
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    nationality: '',
  };

  public error = '';
  public success = '';
  public isLoading = false;
  public isGoogleLoading = false;
  public showPassword = false;
  public showConfirm = false;

  private authService = inject(AuthService);
  private router = inject(Router);

  public submit(form: NgForm) {
    if (form.invalid) {
      this.error = 'Please complete all required fields.';
      this.success = '';
      return;
    }

    // Client-side password match check (belt-and-suspenders before hitting backend)
    if (this.registerData.password !== this.registerData.confirmPassword) {
      this.error = 'Passwords do not match. Please re-enter.';
      this.success = '';
      return;
    }

    if (this.registerData.password.length < 8) {
      this.error = 'Password must be at least 8 characters.';
      this.success = '';
      return;
    }

    this.isLoading = true;
    this.error = '';
    this.success = '';

    this.authService.register(this.registerData).subscribe({
      next: () => {
        this.isLoading = false;
        this.success = 'Account created successfully! Redirecting to login...';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.isLoading = false;
        const status = err?.status;
        if (status === 409) {
          this.error = 'An account with this email already exists. Please sign in instead.';
        } else if (status === 400) {
          // Backend validation error — show details string directly
          const details = err?.error?.details ?? err?.error?.message;
          this.error = details ?? 'Invalid registration details. Please check your inputs.';
        } else {
          this.error = err?.error?.message ?? 'Unable to register. Please try again.';
        }
      },
    });
  }

  public handleGoogleCredential(idToken: string) {
    this.isGoogleLoading = true;
    this.error = '';
    this.success = '';

    this.authService.loginWithGoogle(idToken).pipe(finalize(() => this.isGoogleLoading = false)).subscribe({
      next: resp => this.navigateByRole(resp.user.role),
      error: err => { this.error = err?.error?.message ?? 'Unable to continue with Google. Please try again.'; }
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
