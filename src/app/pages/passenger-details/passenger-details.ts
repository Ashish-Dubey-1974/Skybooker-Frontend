import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BookingStateService } from '../../services/booking-state';
import { BookingService } from '../../services/booking';
import { PassengerSeatRequest, SeatResponse } from '../../models';

@Component({ standalone: true, selector: 'app-passenger-details', imports: [CommonModule, FormsModule], templateUrl: './passenger-details.html', styleUrls: ['./passenger-details.css'] })
export class PassengerDetailsPage implements OnInit {
  private bookingState = inject(BookingStateService);
  private bookingService = inject(BookingService);
  private router = inject(Router);

  passengers: PassengerSeatRequest[] = [];
  seats: SeatResponse[] = [];
  error = '';
  loading = false;
  mealPreference = '';
  extraBaggageKg = 0;

  ngOnInit() {
    const count = this.bookingState.getPassengerCount();
    this.seats = this.bookingState.getSeats();
    if (!this.seats.length) { this.router.navigate(['/flights']); return; }
    this.passengers = Array.from({ length: count }, (_, i) => ({
      title: 'Mr', firstName: '', lastName: '', dateOfBirth: '', gender: 'MALE',
      passportNumber: '', nationality: '', passportExpiry: '',
      seatId: this.seats[i]?.seatId || 0,
      seatNumber: this.seats[i]?.seatNumber || '',
      passengerType: 'ADULT',checkedIn: false
    }));
  }

  proceed() {
    for (const p of this.passengers) {
      if (!p.firstName || !p.lastName || !p.dateOfBirth || !p.passportNumber || !p.nationality || !p.passportExpiry) {
        this.error = 'Please fill all passenger details.'; return;
      }
    }
    this.bookingState.setPassengers(this.passengers);
    this.bookingState.setMealPreference(this.mealPreference);
    this.bookingState.setExtraBaggageKg(this.extraBaggageKg);
    const flight = this.bookingState.getFlight();
    if (flight) {
      this.loading = true;
      this.bookingService.calculateFare(flight.flightId, this.passengers.length, this.extraBaggageKg, !!this.mealPreference).subscribe({
        next: fs => { this.bookingState.setFareSummary(fs); this.loading = false; this.router.navigate(['/booking-review']); },
        error: () => { this.loading = false; this.router.navigate(['/booking-review']); }
      });
    }
  }
}
