import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FlightService } from '../../services/flight';
import { AirlineService } from '../../services/airline';
import { AuthService } from '../../services/auth';
import { FlightResponse, AirportResponse } from '../../models';

@Component({ standalone: true, selector: 'app-manage-flights', imports: [CommonModule, FormsModule, RouterLink], templateUrl: './manage-flights.html', styleUrls: ['./manage-flights.css'] })
export class ManageFlightsPage implements OnInit {
  private flightService = inject(FlightService);
  private airlineService = inject(AirlineService);
  private authService = inject(AuthService);
  flights: FlightResponse[] = [];
  airports: AirportResponse[] = [];
  loading = true;
  showForm = false;
  editFlight: FlightResponse | null = null;
  error = '';
  success = '';
  readonly statusOptions = ['SCHEDULED', 'DELAYED', 'CANCELLED', 'DEPARTED', 'ARRIVED'];
  form: any = { flightNumber: '', originAirportCode: '', destinationAirportCode: '', departureTime: '', arrivalTime: '', aircraftType: '', totalSeats: 180, basePrice: 0 };

  ngOnInit() {
    this.airlineService.getAllAirports().subscribe(a => this.airports = a);
    this.load();
  }

  load() {
    const user = this.authService.currentUser;
    if (!user) {
      this.loading = false;
      this.error = 'Please sign in as airline staff.';
      return;
    }

    this.flightService.getFlightsByAirline(+user.userId).subscribe({
      next: f => { this.flights = f; this.loading = false; },
      error: err => { this.error = err?.error?.message || 'Failed to load flights.'; this.loading = false; }
    });
  }

  save() {
    const user = this.authService.currentUser;
    const dto = { ...this.form, airlineId: user ? +user.userId : 0 };
    const obs = this.editFlight ? this.flightService.updateFlight(this.editFlight.flightId, dto) : this.flightService.addFlight(dto);
    obs.subscribe({ next: () => { this.success = 'Flight saved.'; this.showForm = false; this.editFlight = null; this.load(); }, error: err => this.error = err?.error?.message || 'Save failed.' });
  }

  edit(f: FlightResponse) {
    this.editFlight = f;
    this.form = { flightNumber: f.flightNumber, originAirportCode: f.originAirportCode, destinationAirportCode: f.destinationAirportCode, departureTime: f.departureTime.substring(0,16), arrivalTime: f.arrivalTime.substring(0,16), aircraftType: f.aircraftType, totalSeats: f.availableSeats, basePrice: f.basePrice };
    this.showForm = true;
  }

  updateStatus(f: FlightResponse, status: string) {
    this.flightService.updateStatus(f.flightId, status).subscribe({ next: () => { f.status = status; this.success = 'Status updated.'; }, error: err => this.error = err?.error?.message || 'Failed.' });
  }

  delete(f: FlightResponse) {
    if (!confirm('Delete this flight?')) return;
    this.flightService.deleteFlight(f.flightId).subscribe({ next: () => { this.flights = this.flights.filter(x => x.flightId !== f.flightId); }, error: err => this.error = err?.error?.message || 'Delete failed.' });
  }

  formatDate(dt: string) { return new Date(dt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  statusBadge(status: string) {
    if (status === 'SCHEDULED') return 'badge-info';
    if (status === 'DELAYED') return 'badge-warning';
    if (status === 'CANCELLED') return 'badge-danger';
    return 'badge-success';
  }
}
