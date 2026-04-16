import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';
import { BookingResponse } from '../../models';

@Component({ standalone: true, selector: 'app-all-bookings', imports: [CommonModule, FormsModule, RouterLink], templateUrl: './all-bookings.html', styleUrls: ['./all-bookings.css'] })
export class AllBookingsPage implements OnInit {
  private bookingService = inject(BookingService);
  bookings: BookingResponse[] = [];
  filtered: BookingResponse[] = [];
  loading = true;
  searchQuery = '';
  filterStatus = '';
  error = '';
  success = '';

  ngOnInit() { this.bookingService.getAllBookings().subscribe({ next: b => { this.bookings = b; this.filtered = b; this.loading = false; }, error: () => this.loading = false }); }

  applyFilter() {
    this.filtered = this.bookings.filter(b =>
      (!this.searchQuery || b.pnrCode.includes(this.searchQuery.toUpperCase()) || b.contactEmail.toLowerCase().includes(this.searchQuery.toLowerCase())) &&
      (!this.filterStatus || b.status === this.filterStatus)
    );
  }

  cancelBooking(b: BookingResponse) {
    if (!confirm(`Cancel booking ${b.pnrCode}?`)) return;
    this.bookingService.cancelBooking(b.bookingId).subscribe({ next: updated => { b.status = updated.status; this.success = 'Booking cancelled.'; }, error: err => this.error = err?.error?.message || 'Failed.' });
  }

  formatDate(dt: string) { return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  getStatusClass(s: string) { const m: any = { CONFIRMED: 'badge-success', PENDING: 'badge-warning', CANCELLED: 'badge-danger', COMPLETED: 'badge-info' }; return m[s] || 'badge-neutral'; }
}
