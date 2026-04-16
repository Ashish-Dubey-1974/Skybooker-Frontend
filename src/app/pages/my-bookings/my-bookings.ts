import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';
import { BookingResponse } from '../../models';

@Component({ standalone: true, selector: 'app-my-bookings', imports: [CommonModule, RouterLink], templateUrl: './my-bookings.html', styleUrls: ['./my-bookings.css'] })
export class MyBookingsPage implements OnInit {
  private bookingService = inject(BookingService);
  upcoming: BookingResponse[] = [];
  past: BookingResponse[] = [];
  loading = true;
  activeTab: 'upcoming' | 'past' = 'upcoming';

  ngOnInit() {
    this.bookingService.getMyBookings().subscribe({
      next: bookings => {
        const now = new Date();
        this.upcoming = bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'PENDING');
        this.past = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'CANCELLED' || b.status === 'NO_SHOW');
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  formatDate(dt: string) { return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  formatTime(dt: string) { return new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }

  getStatusClass(s: string): string {
    if (s === 'CONFIRMED') return 'badge-success';
    if (s === 'PENDING') return 'badge-warning';
    if (s === 'CANCELLED') return 'badge-danger';
    if (s === 'COMPLETED') return 'badge-info';
    return 'badge-neutral';
  }

  get displayedBookings() { return this.activeTab === 'upcoming' ? this.upcoming : this.past; }
}
