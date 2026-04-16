import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BookingStateService } from '../../services/booking-state';
import { BookingService } from '../../services/booking';
import { AuthService } from '../../services/auth';
import { FlightResponse, FareSummary, PassengerSeatRequest } from '../../models';

@Component({ standalone: true, selector: 'app-booking-review', imports: [CommonModule, FormsModule], templateUrl: './booking-review.html', styleUrls: ['./booking-review.css'] })
export class BookingReviewPage implements OnInit {
  private bookingState = inject(BookingStateService);
  private bookingService = inject(BookingService);
  private authService = inject(AuthService);
  private router = inject(Router);

  flight: FlightResponse | null = null;
  passengers: PassengerSeatRequest[] = [];
  fareSummary: FareSummary | null = null;
  tripType = 'ONE_WAY';
  contactEmail = '';
  contactPhone = '';
  error = '';
  loading = false;

  ngOnInit() {
    this.flight = this.bookingState.getFlight();
    this.passengers = this.bookingState.getPassengers();
    this.fareSummary = this.bookingState.getFareSummary();
    this.tripType = this.bookingState.getTripType();
    const user = this.authService.currentUser;
    if (user) { this.contactEmail = user.email; }
    if (!this.flight || !this.passengers.length) this.router.navigate(['/flights']);
  }

  confirmBooking() {
    if (!this.contactEmail || !this.contactPhone) { this.error = 'Please provide contact details.'; return; }
    if (!this.flight) return;
    this.loading = true; this.error = '';
    const req = {
      flightId: this.flight.flightId,
      passengerCount: this.passengers.length,
      tripType: this.tripType as 'ONE_WAY' | 'ROUND_TRIP',
      mealPreference: this.bookingState.getMealPreference() || undefined,
      extraBaggageKg: this.bookingState.getExtraBaggageKg(),
      contactEmail: this.contactEmail,
      contactPhone: this.contactPhone,
      passengers: this.passengers,
    };
    this.bookingService.createBooking(req).subscribe({
      next: b => { this.loading = false; this.router.navigate(['/payment', b.bookingId]); },
      error: err => { this.loading = false; this.error = err?.error?.message || 'Failed to create booking.'; }
    });
  }

  formatTime(dt: string) { return new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }
  formatDate(dt: string) { return new Date(dt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); }
}
