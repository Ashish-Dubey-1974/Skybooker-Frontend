import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FlightService } from '../../services/flight';
import { BookingStateService } from '../../services/booking-state';
import { FlightResponse } from '../../models';

@Component({
  standalone: true,
  selector: 'app-flights',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './flights.html',
  styleUrls: ['./flights.css'],
})
export class FlightsPage implements OnInit {
  private flightService = inject(FlightService);
  private bookingState = inject(BookingStateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  flights: FlightResponse[] = [];
  filteredFlights: FlightResponse[] = [];
  loading = false;
  error = '';
  tripType: 'ONE_WAY' | 'ROUND_TRIP' = 'ONE_WAY';
  returnFlights: FlightResponse[] = [];

  // filters
  maxPrice: number | null = null;
  filterAirline = '';
  filterStops = '';
  filterClass = '';
  sortBy = 'price';

  // search params
  origin = '';
  dest = '';
  date = '';
  passengers = 1;

  ngOnInit() {
    this.route.queryParams.subscribe(p => {
      this.origin = p['origin'] || '';
      this.dest = p['dest'] || '';
      this.date = p['date'] || '';
      this.passengers = +p['passengers'] || 1;
      this.filterClass = p['class'] || '';
      this.tripType = p['tripType'] === 'ROUND_TRIP' ? 'ROUND_TRIP' : 'ONE_WAY';
      const returnDate = p['returnDate'];
      if (this.origin && this.dest && this.date) this.search(returnDate);
    });
  }

  search(returnDate?: string) {
    this.loading = true; this.error = '';
    if (this.tripType === 'ROUND_TRIP' && returnDate) {
      this.flightService.searchRoundTrip(this.origin, this.dest, this.date, returnDate, this.passengers, this.filterClass).subscribe({
        next: r => { this.flights = r.outbound; this.returnFlights = r.return; this.applyFilters(); this.loading = false; },
        error: () => { this.error = 'Failed to load flights.'; this.loading = false; }
      });
    } else {
      this.flightService.searchFlights({ origin: this.origin, dest: this.dest, date: this.date, passengers: this.passengers, class: this.filterClass }).subscribe({
        next: r => { this.flights = r; this.applyFilters(); this.loading = false; },
        error: () => { this.error = 'Failed to load flights.'; this.loading = false; }
      });
    }
  }

  applyFilters() {
    let f = [...this.flights];
    if (this.maxPrice) f = f.filter(fl => fl.basePrice <= this.maxPrice!);
    if (this.filterAirline) f = f.filter(fl => fl.airlineName.toLowerCase().includes(this.filterAirline.toLowerCase()));
    if (this.sortBy === 'price') f.sort((a, b) => a.basePrice - b.basePrice);
    else if (this.sortBy === 'duration') f.sort((a, b) => a.durationMinutes - b.durationMinutes);
    else if (this.sortBy === 'departure') f.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
    this.filteredFlights = f;
  }

  selectFlight(flight: FlightResponse) {
    this.bookingState.setFlight(flight);
    this.bookingState.setTripType(this.tripType);
    this.bookingState.setPassengerCount(this.passengers);
    this.router.navigate(['/flights', flight.flightId]);
  }

  formatTime(dt: string): string {
    return new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  formatDuration(mins: number): string {
    return `${Math.floor(mins/60)}h ${mins%60}m`;
  }

  getStatusClass(status: string): string {
    if (status === 'ON_TIME') return 'badge-success';
    if (status === 'DELAYED') return 'badge-warning';
    if (status === 'CANCELLED') return 'badge-danger';
    return 'badge-info';
  }
}
