import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentService } from '../../services/payment';
import { PaymentResponse } from '../../models';

@Component({
  standalone: true,
  selector: 'app-all-payments',
  imports: [CommonModule, FormsModule],
  templateUrl: './all-payments.html',
  styleUrls: ['./all-payments.css']
})
export class AllPaymentsPage implements OnInit {
  private paymentService = inject(PaymentService);
  payments: PaymentResponse[] = [];
  filtered: PaymentResponse[] = [];
  loading = true;
  filterStatus = '';
  error = '';
  success = '';

  ngOnInit() {
    // FIX: use /user/me — backend does not expose /user/{userId} for payments
    this.paymentService.getMyPayments().subscribe({
      next: p => { this.payments = p; this.filtered = p; this.loading = false; },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message ?? 'Failed to load payments.';
      }
    });
  }

  applyFilter() {
    this.filtered = this.payments.filter(p => !this.filterStatus || p.status === this.filterStatus);
  }

  refund(p: PaymentResponse) {
    if (!confirm(`Refund ₹${p.amount} for payment ${p.paymentId}?`)) return;
    this.paymentService.refundPayment(p.paymentId).subscribe({
      next: updated => { p.status = updated.status; this.success = 'Refund initiated successfully.'; },
      error: err => this.error = err?.error?.message ?? 'Refund failed.'
    });
  }

  downloadReceipt(p: PaymentResponse) {
    this.paymentService.downloadReceipt(p.paymentId).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `receipt-${p.paymentId}.pdf`; a.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.error = 'Could not download receipt.'
    });
  }

  formatDate(dt: string) {
    return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  getStatusClass(s: string) {
    const m: any = { PAID: 'badge-success', PENDING: 'badge-warning', FAILED: 'badge-danger', REFUNDED: 'badge-neutral' };
    return m[s] || 'badge-neutral';
  }

  get totalRevenue() {
    return this.filtered.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0);
  }
}