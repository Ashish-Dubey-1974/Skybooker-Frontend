import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { BookingService } from '../../services/booking';
import { PaymentService } from '../../services/payment';

@Component({
  standalone: true,
  selector: 'app-admin-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardPage implements OnInit {
  private bookingService = inject(BookingService);
  private paymentService = inject(PaymentService);

  totalBookings = 0;
  totalRevenue = 0;
  loading = true;
  error = '';

  ngOnInit() {
    const from = new Date(Date.now() - 30 * 86400000).toISOString();
    const to = new Date().toISOString();

    forkJoin({
      bookings: this.bookingService.getAllBookings().pipe(catchError(() => of([]))),
      revenue: this.paymentService.getRevenue(from, to).pipe(catchError(() => of(0)))
    }).subscribe({
      next: ({ bookings, revenue }) => {
        this.totalBookings = bookings.length;
        this.totalRevenue = revenue as number;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load dashboard data.';
      }
    });
  }
}