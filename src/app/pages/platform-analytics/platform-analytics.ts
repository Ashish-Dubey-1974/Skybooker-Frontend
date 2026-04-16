import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../services/booking';
import { PaymentService } from '../../services/payment';
import { BookingResponse } from '../../models';

@Component({ standalone: true, selector: 'app-platform-analytics', imports: [CommonModule, FormsModule], templateUrl: './platform-analytics.html', styleUrls: ['./platform-analytics.css'] })
export class PlatformAnalyticsPage implements OnInit {
  private bookingService = inject(BookingService);
  private paymentService = inject(PaymentService);
  bookings: BookingResponse[] = [];
  loading = true;
  fromDate = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  toDate = new Date().toISOString().split('T')[0];
  revenue = 0;

  ngOnInit() { this.load(); }

  load() {
    this.bookingService.getAllBookings().subscribe({ next: b => { this.bookings = b; this.loading = false; }, error: () => this.loading = false });
    this.paymentService.getRevenue(this.fromDate, this.toDate).subscribe({ next: r => this.revenue = r, error: () => {} });
  }

  get confirmedBookings() { return this.bookings.filter(b => b.status === 'CONFIRMED').length; }
  get cancelledBookings() { return this.bookings.filter(b => b.status === 'CANCELLED').length; }
  get completedBookings() { return this.bookings.filter(b => b.status === 'COMPLETED').length; }
  get pendingBookings() { return this.bookings.filter(b => b.status === 'PENDING').length; }

  getTopRoutes(): { route: string; count: number }[] {
    const routeMap: any = {};
    this.bookings.forEach(b => {
      if (b.flight) {
        const key = `${b.flight.originCode} → ${b.flight.destinationCode}`;
        routeMap[key] = (routeMap[key] || 0) + 1;
      }
    });
    return Object.entries(routeMap).map(([route, count]) => ({ route, count: count as number })).sort((a, b) => b.count - a.count).slice(0, 5);
  }
}
