import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FlightService } from '../../services/flight';
import { AuthService } from '../../services/auth';
import { FlightResponse } from '../../models';

@Component({ standalone: true, selector: 'app-airline-dashboard', imports: [CommonModule, RouterLink], templateUrl: './airline-dashboard.html', styleUrls: ['./airline-dashboard.css'] })
export class AirlineDashboardPage implements OnInit {
  private flightService = inject(FlightService);
  private authService = inject(AuthService);
  flights: FlightResponse[] = [];
  loading = true;
  error = '';

  ngOnInit() {
    const user = this.authService.currentUser;
    if (user) {
      this.flightService.getFlightsByAirline(+user.userId).subscribe({
        next: f => { this.flights = f; this.loading = false; },
        error: err => {
          this.error = err?.error?.message ?? 'Unable to load airline flights.';
          this.loading = false;
        }
      });
    } else {
      this.loading = false;
    }
  }

  get totalFlights() { return this.flights.length; }
  get activeFlights() { return this.flights.filter(f => f.status === 'SCHEDULED' || f.status === 'DELAYED').length; }
  get totalSeats() { return this.flights.reduce((s, f) => s + f.availableSeats, 0); }

  formatTime(dt: string) { return new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }
  formatDate(dt: string) { return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }
  statusBadge(status: string) {
    if (status === 'SCHEDULED') return 'badge-info';
    if (status === 'DELAYED') return 'badge-warning';
    if (status === 'CANCELLED') return 'badge-danger';
    return 'badge-success';
  }
}
