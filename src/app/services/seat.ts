import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SeatResponse, CreateSeatDto } from '../models';

@Injectable({ providedIn: 'root' })
export class SeatService {
  private base = environment.seatsApiUrl;
  constructor(private http: HttpClient) {}
  getSeatMap(flightId: number): Observable<SeatResponse[]> { return this.http.get<SeatResponse[]>(`${this.base}/map/${flightId}`); }
  getAvailableSeats(flightId: number): Observable<SeatResponse[]> { return this.http.get<SeatResponse[]>(`${this.base}/available/${flightId}`); }
  getAvailableByClass(flightId: number, seatClass: string): Observable<SeatResponse[]> { return this.http.get<SeatResponse[]>(`${this.base}/${flightId}/available/${seatClass}`); }
  getSeatById(seatId: number): Observable<SeatResponse> { return this.http.get<SeatResponse>(`${this.base}/${seatId}`); }
  holdSeat(seatId: number, _userId: number): Observable<SeatResponse> { return this.http.put<SeatResponse>(`${this.base}/${seatId}/hold`, {}); }
  releaseSeat(seatId: number): Observable<void> { return this.http.put<void>(`${this.base}/${seatId}/release`, {}); }
  confirmSeat(seatId: number): Observable<void> { return this.http.put<void>(`${this.base}/${seatId}/confirm`, {}); }
  countAvailableByClass(flightId: number, seatClass: string): Observable<number> {
    return this.http.get<{ availableCount: number }>(`${this.base}/count/${flightId}/${seatClass}`)
      .pipe(map(response => response.availableCount));
  }
  updateSeat(seatId: number, dto: Partial<CreateSeatDto>): Observable<SeatResponse> { return this.http.put<SeatResponse>(`${this.base}/${seatId}`, dto); }
  addSeats(flightId: number, seats: CreateSeatDto[]): Observable<void> { return this.http.post<void>(`${this.base}/flight/${flightId}/batch`, seats); }
  deleteSeatsForFlight(flightId: number): Observable<void> { return this.http.delete<void>(`${this.base}/flight/${flightId}`); }
}
