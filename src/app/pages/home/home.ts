import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { AirlineService } from '../../services/airline';
import { BookingStateService } from '../../services/booking-state';
import { AirportResponse } from '../../models';
import { debounceTime, Subject, switchMap, of, catchError } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
})
export class HomePage implements OnInit {
  public currentUser$ = inject(AuthService).currentUser$;
  private airlineService = inject(AirlineService);
  private bookingState = inject(BookingStateService);
  private router = inject(Router);

  tripType: 'ONE_WAY' | 'ROUND_TRIP' = 'ONE_WAY';
  origin = '';
  destination = '';
  departureDate = '';
  returnDate = '';
  passengers = 1;
  seatClass = 'Economy';

  originQuery = '';
  destQuery = '';
  originSuggestions: AirportResponse[] = [];
  destSuggestions: AirportResponse[] = [];
  showOriginSug = false;
  showDestSug = false;

  private originSearch$ = new Subject<string>();
  private destSearch$ = new Subject<string>();

  ngOnInit() {
    this.departureDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    this.returnDate = new Date(Date.now() + 7*86400000).toISOString().split('T')[0];

    this.originSearch$.pipe(debounceTime(300), switchMap(q => q.length >= 2 ? this.airlineService.searchAirports(q).pipe(catchError(() => of([]))) : of([]))).subscribe(r => { this.originSuggestions = r; this.showOriginSug = r.length > 0; });
    this.destSearch$.pipe(debounceTime(300), switchMap(q => q.length >= 2 ? this.airlineService.searchAirports(q).pipe(catchError(() => of([]))) : of([]))).subscribe(r => { this.destSuggestions = r; this.showDestSug = r.length > 0; });
  }

  onOriginInput(v: string) { this.originQuery = v; this.originSearch$.next(v); }
  onDestInput(v: string) { this.destQuery = v; this.destSearch$.next(v); }

  selectOrigin(a: AirportResponse) { this.origin = a.iataCode; this.originQuery = `${a.iataCode} — ${a.name}, ${a.city}`; this.showOriginSug = false; }
  selectDest(a: AirportResponse) { this.destination = a.iataCode; this.destQuery = `${a.iataCode} — ${a.name}, ${a.city}`; this.showDestSug = false; }

  search() {
    if (!this.origin || !this.destination || !this.departureDate) return;
    this.bookingState.setTripType(this.tripType);
    this.bookingState.setPassengerCount(this.passengers);
    this.bookingState.setSelectedClass(this.seatClass);
    this.router.navigate(['/flights'], { queryParams: { origin: this.origin, dest: this.destination, date: this.departureDate, returnDate: this.returnDate, passengers: this.passengers, class: this.seatClass, tripType: this.tripType } });
  }

  swapRoutes() { [this.origin, this.destination] = [this.destination, this.origin]; [this.originQuery, this.destQuery] = [this.destQuery, this.originQuery]; }
}
