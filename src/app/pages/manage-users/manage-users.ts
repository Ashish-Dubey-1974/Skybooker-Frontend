import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserProfile } from '../../models';

@Component({
  standalone: true,
  selector: 'app-manage-users',
  imports: [CommonModule, FormsModule],
  templateUrl: './manage-users.html',
  styleUrls: ['./manage-users.css']
})
export class ManageUsersPage implements OnInit {
  private http = inject(HttpClient);
  users: UserProfile[] = [];
  filtered: UserProfile[] = [];
  loading = true;
  searchQuery = '';
  filterRole = '';
  error = '';
  success = '';
  roleSaving = new Set<number>();
  readonly roleOptions: UserProfile['role'][] = ['PASSENGER', 'AIRLINE_STAFF', 'ADMIN'];

  ngOnInit() {
    this.http.get<UserProfile[]>(`${environment.authApiUrl}/users`).subscribe({
      next: u => { this.users = u; this.filtered = u; this.loading = false; },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message ?? 'Failed to load users.';
      }
    });
  }

  applyFilter() {
    this.filtered = this.users.filter(u =>
      (u.fullName.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
       u.email.toLowerCase().includes(this.searchQuery.toLowerCase())) &&
      (!this.filterRole || u.role === this.filterRole)
    );
  }

  suspend(u: UserProfile) {
    this.clearAlerts();
    this.http.put(`${environment.authApiUrl}/users/${u.userId}/suspend`, {}).subscribe({
      next: () => { u.isActive = false; this.success = `${u.fullName} has been suspended.`; },
      error: err => this.error = err?.error?.message ?? 'Failed to suspend user.'
    });
  }

  reactivate(u: UserProfile) {
    this.clearAlerts();
    this.http.put(`${environment.authApiUrl}/users/${u.userId}/reactivate`, {}).subscribe({
      next: () => { u.isActive = true; this.success = `${u.fullName} has been reactivated.`; },
      error: err => this.error = err?.error?.message ?? 'Failed to reactivate user.'
    });
  }

  changeRole(u: UserProfile, nextRole: UserProfile['role']) {
    if (u.role === nextRole) return;

    this.clearAlerts();
    this.roleSaving.add(u.userId);

    this.http.put<UserProfile>(`${environment.authApiUrl}/users/${u.userId}/role`, { role: nextRole })
      .pipe(finalize(() => this.roleSaving.delete(u.userId)))
      .subscribe({
        next: updated => {
          Object.assign(u, updated);
          this.applyFilter();
          this.success = `${u.fullName}'s role is now ${this.displayRole(u.role)}.`;
        },
        error: err => this.error = err?.error?.message ?? 'Failed to update role.'
      });
  }

  delete(u: UserProfile) {
    this.clearAlerts();
    if (!confirm(`Permanently delete ${u.fullName}? This cannot be undone.`)) return;
    // Correct endpoint: DELETE /api/auth/deactivate/{id}
    this.http.delete(`${environment.authApiUrl}/deactivate/${u.userId}`).subscribe({
      next: () => {
        this.users = this.users.filter(x => x.userId !== u.userId);
        this.applyFilter();
        this.success = `${u.fullName} has been deleted.`;
      },
      error: err => this.error = err?.error?.message ?? 'Failed to delete user.'
    });
  }

  private clearAlerts() {
    this.error = '';
    this.success = '';
  }

  displayRole(role: string): string {
    return role.replace('_', ' ');
  }
}
