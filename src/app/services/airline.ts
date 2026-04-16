import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AirlineResponse, AirportResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AirlineService {
  private airlinesBase = environment.airlinesApiUrl;  // http://localhost:5008/api/airlines
  private airportsBase = environment.airportsApiUrl;  // http://localhost:5008/api/airports
  constructor(private http: HttpClient) {}
  searchAirports(query: string): Observable<AirportResponse[]> { return this.http.get<AirportResponse[]>(`${this.airportsBase}/search?q=${encodeURIComponent(query)}`); }
  getAllAirports(): Observable<AirportResponse[]> { return this.http.get<AirportResponse[]>(this.airportsBase); }
  getAirportById(id: number): Observable<AirportResponse> { return this.http.get<AirportResponse>(`${this.airportsBase}/${id}`); }
  getAirportsByCity(city: string): Observable<AirportResponse[]> { return this.http.get<AirportResponse[]>(`${this.airportsBase}/city/${city}`); }
  createAirport(dto: any): Observable<AirportResponse> { return this.http.post<AirportResponse>(this.airportsBase, dto); }
  updateAirport(id: number, dto: any): Observable<AirportResponse> { return this.http.put<AirportResponse>(`${this.airportsBase}/${id}`, dto); }
  getAllAirlines(): Observable<AirlineResponse[]> { return this.http.get<AirlineResponse[]>(this.airlinesBase); }
  getAirlineById(id: number): Observable<AirlineResponse> { return this.http.get<AirlineResponse>(`${this.airlinesBase}/${id}`); }
  getAirlineByIata(code: string): Observable<AirlineResponse> { return this.http.get<AirlineResponse>(`${this.airlinesBase}/iata/${code}`); }
  createAirline(dto: any): Observable<AirlineResponse> { return this.http.post<AirlineResponse>(this.airlinesBase, dto); }
  updateAirline(id: number, dto: any): Observable<AirlineResponse> { return this.http.put<AirlineResponse>(`${this.airlinesBase}/${id}`, dto); }
  deactivateAirline(id: number): Observable<void> { return this.http.put<void>(`${this.airlinesBase}/${id}/deactivate`, {}); }
  reactivateAirline(id: number): Observable<void> { return this.http.put<void>(`${this.airlinesBase}/${id}/reactivate`, {}); }
}
