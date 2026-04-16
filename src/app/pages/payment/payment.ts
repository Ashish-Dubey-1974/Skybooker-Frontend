import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../services/payment';
import { BookingService } from '../../services/booking';
import { BookingStateService } from '../../services/booking-state';
import { NotificationService } from '../../services/notification';
import { BookingResponse } from '../../models';

@Component({ standalone: true, selector: 'app-payment', imports: [CommonModule, FormsModule], templateUrl: './payment.html', styleUrls: ['./payment.css'] })
export class PaymentPage implements OnInit {
  private route = inject(ActivatedRoute);
  private paymentService = inject(PaymentService);
  private bookingService = inject(BookingService);
  private bookingState = inject(BookingStateService);
  private notifService = inject(NotificationService);
  private router = inject(Router);

  bookingId = '';
  booking: BookingResponse | null = null;
  paymentMode: 'CARD' | 'UPI' | 'NETBANKING' | 'WALLET' = 'CARD';
  upiId = '';
  loading = false;
  error = '';
  step: 'form' | 'processing' | 'done' = 'form';

  ngOnInit() {
    this.bookingId = this.route.snapshot.paramMap.get('bookingId')!;
    this.bookingService.getBookingById(this.bookingId).subscribe({
      next: b => this.booking = b,
      error: () => this.error = 'Could not load booking details.'
    });
  }

  pay() {
    if (!this.booking) return;
    if (this.paymentMode === 'UPI' && !this.upiId.trim()) {
      this.error = 'Please enter your UPI ID.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.step = 'processing';

    this.paymentService.initiatePayment({
      bookingId: this.bookingId,
      amount: this.booking.totalFare,
      paymentMode: this.paymentMode,
      vpa: this.paymentMode === 'UPI' ? this.upiId : undefined,
    }).subscribe({
      next: order => this.completeMockPayment(order.paymentId),
      error: err => {
        this.loading = false;
        this.step = 'form';
        this.error = err?.error?.message || 'Mock payment service is unavailable. Please try again.';
      }
    });
  }

  private completeMockPayment(paymentId: string) {
    this.paymentService.completeMockPayment(paymentId).subscribe({
      next: () => {
        this.loading = false;
        this.step = 'done';
        this.notifService.addNotification(
          'BOOKING_CONFIRMED',
          'Booking Confirmed!',
          `Your booking ${this.bookingId} has been confirmed. Have a great flight!`,
          this.bookingId
        );
        this.bookingState.clearAll();
        this.router.navigate(['/booking-confirmation', this.bookingId]);
      },
      error: err => {
        this.loading = false;
        this.step = 'form';
        this.error = err?.error?.message || 'Mock payment failed. Please try again.';
      }
    });
  }
}
