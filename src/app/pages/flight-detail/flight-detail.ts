import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FlightService } from '../../services/flight';
import { BookingStateService } from '../../services/booking-state';
import { FlightResponse } from '../../models';

@Component({ standalone: true, selector: 'app-flight-detail', imports: [CommonModule, RouterLink], templateUrl: './flight-detail.html', styleUrls: ['./flight-detail.css'] })
export class FlightDetailPage implements OnInit {
  private route = inject(ActivatedRoute);
  private flightService = inject(FlightService);
  private bookingState = inject(BookingStateService);
  private router = inject(Router);
  flight: FlightResponse | null = null;
  loading = true;
  error = '';
  selectedClass = 'Economy';

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    const existing = this.bookingState.getFlight();
    if (existing && existing.flightId === id) { this.flight = existing; this.loading = false; return; }
    this.flightService.getFlightById(id).subscribe({ next: f => { this.flight = f; this.loading = false; }, error: () => { this.error = 'Flight not found.'; this.loading = false; } });
  }

  selectClass(cls: string) { this.selectedClass = cls; }

  proceed() {
    if (!this.flight) return;
    this.bookingState.setFlight(this.flight);
    this.bookingState.setSelectedClass(this.selectedClass);
    this.router.navigate(['/seat-map', this.flight.flightId]);
  }

  formatTime(dt: string) { return new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }
  formatDate(dt: string) { return new Date(dt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  formatDuration(m: number) { return `${Math.floor(m/60)}h ${m%60}m`; }
  getClassKeys() { return this.flight ? Object.keys(this.flight.fareClasses) : []; }
}
