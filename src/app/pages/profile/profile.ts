import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { environment } from '../../../environments/environment';

@Component({ standalone: true, selector: 'app-profile', imports: [CommonModule, FormsModule, RouterLink], templateUrl: './profile.html', styleUrls: ['./profile.css'] })
export class ProfilePage implements OnInit {
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  private router = inject(Router);
  public currentUser$ = this.authService.currentUser$;
  editMode = false;
  loading = false;
  error = '';
  success = '';
  editData: any = {};

  ngOnInit() {
    const u = this.authService.currentUser;
    if (u) this.editData = { fullName: u.fullName, passportNumber: (u as any).passportNumber || '', nationality: (u as any).nationality || '' };
  }

  saveProfile() {
    this.loading = true; this.error = '';
    this.authService.updateProfile(this.editData).subscribe({
      next: () => { this.success = 'Profile updated.'; this.editMode = false; this.loading = false; },
      error: err => { this.error = err?.error?.message || 'Update failed.'; this.loading = false; }
    });
  }

  logout() { this.authService.logout(); this.router.navigate(['/login']); }
}
