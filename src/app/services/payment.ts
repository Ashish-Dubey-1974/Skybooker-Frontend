import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { PaymentResponse, RazorpayOrderResponse, InitiatePaymentRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private base = environment.paymentsApiUrl;
  constructor(private http: HttpClient) {}

  initiatePayment(dto: InitiatePaymentRequest): Observable<RazorpayOrderResponse> {
    return this.http.post<RazorpayOrderResponse>(`${this.base}/initiate`, dto);
  }

  completeMockPayment(paymentId: string): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.base}/${paymentId}/mock-complete`, {});
  }

  getPaymentByBooking(bookingId: string): Observable<PaymentResponse> {
    return this.http.get<PaymentResponse>(`${this.base}/booking/${bookingId}`);
  }

  getPaymentById(paymentId: string): Observable<PaymentResponse> {
    // Backend: GET /api/payments/{paymentId}
    return this.http.get<PaymentResponse>(`${this.base}/${paymentId}`);
  }

  // FIX: Backend has GET /user/me (JWT-based), NOT /user/{userId}
  getMyPayments(): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.base}/user/me`);
  }

  // Keep old method name as alias for backwards compatibility but route it correctly
  getPaymentsByUser(_userId?: number): Observable<PaymentResponse[]> {
    return this.getMyPayments();
  }

  // Refund: backend expects { paymentId, amount } body — Admin only
  refundPayment(paymentId: string, amount?: number): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.base}/refund`, { paymentId, amount });
  }

  downloadReceipt(paymentId: string): Observable<Blob> {
    return this.http.get(`${this.base}/receipt/${paymentId}`, { responseType: 'blob' });
  }

  // FIX: Backend returns { from, to, revenue, currency } — extract .revenue number
  getRevenue(from: string, to: string): Observable<number> {
    const p = new HttpParams().set('from', from).set('to', to);
    return this.http.get<any>(`${this.base}/revenue`, { params: p }).pipe(
      map(res => (typeof res === 'number' ? res : (res?.revenue ?? 0)))
    );
  }

  // NOTE: Backend has NO GET /api/payments (all payments) endpoint.
  // Admin payments page should use getRevenue + per-booking lookups.
  // This method is kept but uses /user/me as fallback.
  getAllPayments(): Observable<PaymentResponse[]> {
    return this.getMyPayments();
  }
}
