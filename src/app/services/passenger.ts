import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PassengerResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class PassengerService {
  private base = environment.passengersApiUrl;
  constructor(private http: HttpClient) {}
  addPassenger(dto: any): Observable<PassengerResponse> { return this.http.post<PassengerResponse>(this.base, dto); }
  getPassengerById(id: number): Observable<PassengerResponse> { return this.http.get<PassengerResponse>(`${this.base}/${id}`); }
  getPassengersByBooking(bookingId: string): Observable<PassengerResponse[]> { return this.http.get<PassengerResponse[]>(`${this.base}/booking/${bookingId}`); }
  getPassengerByPassport(passportNumber: string): Observable<PassengerResponse> { return this.http.get<PassengerResponse>(`${this.base}/passport/${passportNumber}`); }
  updatePassenger(id: number, dto: any): Observable<PassengerResponse> { return this.http.put<PassengerResponse>(`${this.base}/${id}`, dto); }
  assignSeat(passengerId: number, seatId: number, seatNumber: string): Observable<PassengerResponse> { return this.http.put<PassengerResponse>(`${this.base}/${passengerId}/seat`, { seatId, seatNumber }); }
  webCheckIn(passengerId: number, newSeatId: number, newSeatNumber: string): Observable<PassengerResponse> { return this.http.post<PassengerResponse>(`${this.base}/${passengerId}/checkin`, { newSeatId, newSeatNumber }); }
  deletePassenger(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/${id}`); }
  getPassengerCount(bookingId: string): Observable<number> { return this.http.get<number>(`${this.base}/count/${bookingId}`); }
}
