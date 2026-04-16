import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BookingResponse, CreateBookingRequest, FareSummary } from '../models';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private base = environment.bookingsApiUrl;
  constructor(private http: HttpClient) {}
  createBooking(dto: CreateBookingRequest): Observable<BookingResponse> { return this.http.post<BookingResponse>(this.base, dto); }
  getBookingById(id: string): Observable<BookingResponse> { return this.http.get<BookingResponse>(`${this.base}/${id}`); }
  getBookingByPnr(pnr: string): Observable<BookingResponse> { return this.http.get<BookingResponse>(`${this.base}/pnr/${pnr}`); }
  getMyBookings(): Observable<BookingResponse[]> { return this.http.get<BookingResponse[]>(`${this.base}/user/me`); }
  getUpcomingBookings(): Observable<BookingResponse[]> { return this.http.get<BookingResponse[]>(`${this.base}/user/me/upcoming`); }
  getPastBookings(userId: number): Observable<BookingResponse[]> { return this.http.get<BookingResponse[]>(`${this.base}/user/${userId}/past`); }
  cancelBooking(id: string, reason?: string): Observable<BookingResponse> { return this.http.put<BookingResponse>(`${this.base}/${id}/cancel`, { reason }); }
  confirmBooking(id: string, paymentId: string): Observable<BookingResponse> { return this.http.put<BookingResponse>(`${this.base}/${id}/confirm`, JSON.stringify(paymentId), { headers: { 'Content-Type': 'application/json' } }); }
  updateBookingStatus(id: string, status: string): Observable<BookingResponse> { return this.http.put<BookingResponse>(`${this.base}/${id}/status`, { status }); }
  calculateFare(flightId: number, passengers: number, extraBaggageKg: number, hasMeal: boolean): Observable<FareSummary> {
    let p = new HttpParams().set('flightId', flightId.toString()).set('passengers', passengers.toString()).set('extraBaggageKg', extraBaggageKg.toString()).set('hasMeal', hasMeal.toString());
    return this.http.post<FareSummary>(`${this.base}/calculate-fare`, null, { params: p });
  }
  addAddOns(bookingId: string, dto: any): Observable<BookingResponse> { return this.http.post<BookingResponse>(`${this.base}/${bookingId}/addons`, dto); }
  getBookingsByFlight(flightId: number): Observable<BookingResponse[]> { return this.http.get<BookingResponse[]>(`${this.base}/flight/${flightId}`); }
  getFlightRevenueSummary(flightId: number): Observable<any> { return this.http.get<any>(`${this.base}/flight/${flightId}/revenue-summary`); }
  getAllBookings(): Observable<BookingResponse[]> { return this.http.get<BookingResponse[]>(this.base); }
}
