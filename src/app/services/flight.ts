import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { FlightResponse, FlightSearchParams, RoundTripResult, FlightRevenueDto, FlightCreateDto } from '../models';

@Injectable({ providedIn: 'root' })
export class FlightService {
  private base = environment.flightsApiUrl;
  constructor(private http: HttpClient) {}

  searchFlights(params: FlightSearchParams): Observable<FlightResponse[]> {
    let p = new HttpParams().set('origin', params.origin).set('dest', params.dest).set('date', params.date).set('passengers', params.passengers.toString());
    if (params.class) p = p.set('class', params.class);
    if (params.airline) p = p.set('airline', params.airline);
    if (params.maxPrice != null) p = p.set('maxPrice', params.maxPrice.toString());
    if (params.departureTimeRange) p = p.set('departureTimeRange', params.departureTimeRange);
    return this.http.get<FlightResponse[]>(`${this.base}/search`, { params: p });
  }

  searchRoundTrip(origin: string, dest: string, departure: string, returnDate: string, passengers: number, seatClass?: string): Observable<RoundTripResult> {
    let p = new HttpParams().set('origin', origin).set('dest', dest).set('departure', departure).set('return', returnDate).set('passengers', passengers.toString());
    if (seatClass) p = p.set('class', seatClass);
    return this.http.get<RoundTripResult>(`${this.base}/roundtrip`, { params: p });
  }

  getFlightById(id: number): Observable<FlightResponse> { return this.http.get<FlightResponse>(`${this.base}/${id}`); }
  addFlight(dto: FlightCreateDto): Observable<FlightResponse> { return this.http.post<FlightResponse>(this.base, dto); }
  updateFlight(id: number, dto: Partial<FlightCreateDto>): Observable<FlightResponse> { return this.http.put<FlightResponse>(`${this.base}/${id}`, dto); }
  updateStatus(id: number, status: string): Observable<void> { return this.http.put<void>(`${this.base}/${id}/status`, { status }); }
  deleteFlight(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/${id}`); }
  getFlightsByAirline(airlineId: number): Observable<FlightResponse[]> { return this.http.get<FlightResponse[]>(`${this.base}/airline/${airlineId}`); }
  getFlightRevenue(id: number): Observable<FlightRevenueDto> { return this.http.get<FlightRevenueDto>(`${this.base}/${id}/revenue`); }
  getFlightsByStatus(status: string): Observable<FlightResponse[]> { return this.http.get<FlightResponse[]>(`${this.base}/status/${status}`); }
}
