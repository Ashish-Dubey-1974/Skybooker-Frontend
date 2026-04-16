import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';
import { PassengerService } from '../../services/passenger';
import { SeatService } from '../../services/seat';
import { AuthService } from '../../services/auth';
import { BookingResponse, PassengerResponse, SeatResponse } from '../../models';

@Component({ standalone: true, selector: 'app-web-checkin', imports: [CommonModule, RouterLink], templateUrl: './web-checkin.html', styleUrls: ['./web-checkin.css'] })
export class WebCheckinPage implements OnInit {
  private route = inject(ActivatedRoute);
  private bookingService = inject(BookingService);
  private passengerService = inject(PassengerService);
  private seatService = inject(SeatService);
  private authService = inject(AuthService);
  private router = inject(Router);

  booking: BookingResponse | null = null;
  passengers: PassengerResponse[] = [];
  seats: SeatResponse[] = [];
  selectedPassengerId: number | null = null;
  newSeat: SeatResponse | null = null;
  loading = true;
  checkingIn = false;
  error = '';
  success = '';
  rows: number[] = [];
  columns = ['A', 'B', 'C', 'D', 'E', 'F'];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('bookingId')!;
    this.bookingService.getBookingById(id).subscribe({
      next: b => {
        this.booking = b;
        this.passengerService.getPassengersByBooking(id).subscribe(ps => { this.passengers = ps; this.loading = false; });
        if (b.flightId) {
          this.seatService.getSeatMap(b.flightId).subscribe(s => {
            this.seats = s;
            this.rows = Array.from({ length: Math.max(...s.map(x => x.row), 30) }, (_, i) => i + 1);
          });
        }
      },
      error: () => { this.error = 'Booking not found.'; this.loading = false; }
    });
  }

  selectSeat(seat: SeatResponse | undefined) {
    if (!seat || seat.status !== 'AVAILABLE') return;
    this.newSeat = seat;
  }

  getSeat(row: number, col: string): SeatResponse | undefined { return this.seats.find(s => s.row === row && s.column === col); }

  getSeatClass(seat: SeatResponse | undefined): string {
    if (!seat) return 'seat-empty';
    if (this.newSeat?.seatId === seat.seatId) return 'seat-btn seat-selected';
    if (seat.status === 'AVAILABLE') return 'seat-btn seat-available';
    if (seat.status === 'HELD') return 'seat-btn seat-held';
    return 'seat-btn seat-confirmed';
  }

  checkIn() {
    if (!this.selectedPassengerId || !this.newSeat) { this.error = 'Please select a passenger and a new seat.'; return; }
    this.checkingIn = true; this.error = '';
    this.passengerService.webCheckIn(this.selectedPassengerId, this.newSeat.seatId, this.newSeat.seatNumber).subscribe({
      next: () => { this.checkingIn = false; this.success = 'Check-in successful! Your boarding pass is ready.'; },
      error: err => { this.checkingIn = false; this.error = err?.error?.message || 'Check-in failed.'; }
    });
  }

  isCheckinOpen(): boolean {
    if (!this.booking?.flight) return false;
    const dep = new Date(this.booking.flight.departureTime);
    const now = new Date();
    const diff = (dep.getTime() - now.getTime()) / 3600000;
    return diff <= 24 && diff >= 1;
  }
}
