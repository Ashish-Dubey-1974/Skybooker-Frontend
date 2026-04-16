import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';
import { PaymentService } from '../../services/payment';
import { BookingResponse, PaymentResponse } from '../../models';

@Component({ standalone: true, selector: 'app-booking-detail', imports: [CommonModule, RouterLink], templateUrl: './booking-detail.html', styleUrls: ['./booking-detail.css'] })
export class BookingDetailPage implements OnInit {
  private route = inject(ActivatedRoute);
  private bookingService = inject(BookingService);
  private paymentService = inject(PaymentService);
  private router = inject(Router);
  booking: BookingResponse | null = null;
  payment: PaymentResponse | null = null;
  loading = true;
  cancelling = false;
  error = '';
  success = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.bookingService.getBookingById(id).subscribe({
      next: b => {
        this.booking = b; this.loading = false;
        if (b.paymentId) this.paymentService.getPaymentById(b.paymentId).subscribe(p => this.payment = p);
      },
      error: () => { this.error = 'Booking not found.'; this.loading = false; }
    });
  }

  cancel() {
    if (!this.booking || !confirm('Are you sure you want to cancel this booking?')) return;
    this.cancelling = true;
    this.bookingService.cancelBooking(this.booking.bookingId).subscribe({
      next: b => { this.booking = b; this.cancelling = false; this.success = 'Booking cancelled. Refund will be processed in 5–7 working days.'; },
      error: err => { this.cancelling = false; this.error = err?.error?.message || 'Cancellation failed.'; }
    });
  }

  downloadReceipt() {
    if (!this.payment) return;
    this.paymentService.downloadReceipt(this.payment.paymentId).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `receipt-${this.payment!.paymentId}.pdf`; a.click();
      URL.revokeObjectURL(url);
    });
  }

  formatTime(dt: string) { return new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }
  formatDate(dt: string) { return new Date(dt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  getStatusClass(s: string) { const m: any = { CONFIRMED: 'badge-success', PENDING: 'badge-warning', CANCELLED: 'badge-danger', COMPLETED: 'badge-info' }; return m[s] || 'badge-neutral'; }
  canCancel() { return this.booking?.status === 'CONFIRMED' || this.booking?.status === 'PENDING'; }
  canCheckIn() { if (!this.booking?.flight) return false; const dep = new Date(this.booking.flight.departureTime); const now = new Date(); const diff = (dep.getTime() - now.getTime()) / 3600000; return diff <= 24 && diff >= 1; }
}
