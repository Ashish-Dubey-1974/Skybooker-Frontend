import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';
import { PaymentService } from '../../services/payment';
import { BookingResponse, PaymentResponse } from '../../models';

@Component({ standalone: true, selector: 'app-booking-confirmation', imports: [CommonModule, RouterLink], templateUrl: './booking-confirmation.html', styleUrls: ['./booking-confirmation.css'] })
export class BookingConfirmationPage implements OnInit {
  private route = inject(ActivatedRoute);
  private bookingService = inject(BookingService);
  private paymentService = inject(PaymentService);
  booking: BookingResponse | null = null;
  payment: PaymentResponse | null = null;
  loading = true;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('bookingId')!;
    this.bookingService.getBookingById(id).subscribe({
      next: b => {
        this.booking = b; this.loading = false;
        if (b.paymentId) this.paymentService.getPaymentById(b.paymentId).subscribe(p => this.payment = p);
      },
      error: () => this.loading = false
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
}
