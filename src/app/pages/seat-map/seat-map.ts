import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SeatService } from '../../services/seat';
import { AuthService } from '../../services/auth';
import { BookingStateService } from '../../services/booking-state';
import { SeatResponse } from '../../models';

@Component({ standalone: true, selector: 'app-seat-map', imports: [CommonModule, FormsModule], templateUrl: './seat-map.html', styleUrls: ['./seat-map.css'] })
export class SeatMapPage implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private seatService = inject(SeatService);
  private authService = inject(AuthService);
  private bookingState = inject(BookingStateService);
  private router = inject(Router);

  seats: SeatResponse[] = [];
  loading = true;
  error = '';
  selectedSeats: SeatResponse[] = [];
  flightId = 0;
  passengerCount = 1;
  selectedClass = 'Economy';
  holdTimer = 900;
  timerInterval: any;
  filterClass = '';

  rows: number[] = [];
  columns = ['A', 'B', 'C', 'D', 'E', 'F'];

  ngOnInit() {
    this.flightId = +this.route.snapshot.paramMap.get('flightId')!;
    this.passengerCount = this.bookingState.getPassengerCount();
    this.selectedClass = this.bookingState.getSelectedClass();
    this.filterClass = this.selectedClass;
    this.loadSeatMap();
  }

  loadSeatMap() {
    this.seatService.getSeatMap(this.flightId).subscribe({
      next: s => {
        this.seats = s;
        const maxRow = Math.max(...s.map(seat => seat.row), 30);
        this.rows = Array.from({length: maxRow}, (_, i) => i + 1);
        this.loading = false;
      },
      error: () => { this.error = 'Failed to load seat map.'; this.loading = false; }
    });
  }

  getSeat(row: number, col: string): SeatResponse | undefined {
    const filtered = this.filterClass ? this.seats.filter(s => s.seatClass.toLowerCase() === this.filterClass.toLowerCase()) : this.seats;
    return filtered.find(s => s.row === row && s.column === col);
  }

  getSeatClass(seat: SeatResponse | undefined): string {
    if (!seat) return 'seat-empty';
    if (this.selectedSeats.find(s => s.seatId === seat.seatId)) return 'seat-btn seat-selected';
    if (seat.status === 'AVAILABLE') return 'seat-btn seat-available';
    if (seat.status === 'HELD') return 'seat-btn seat-held';
    return 'seat-btn seat-confirmed';
  }

  toggleSeat(seat: SeatResponse | undefined) {
    if (!seat || seat.status !== 'AVAILABLE') return;
    const idx = this.selectedSeats.findIndex(s => s.seatId === seat.seatId);
    if (idx >= 0) {
      this.seatService.releaseSeat(seat.seatId).subscribe();
      this.selectedSeats.splice(idx, 1);
    } else {
      if (this.selectedSeats.length >= this.passengerCount) { this.error = `You can only select ${this.passengerCount} seat(s).`; return; }
      const userId = +this.authService.currentUser!.userId;
      this.seatService.holdSeat(seat.seatId, userId).subscribe({
        next: updated => { this.selectedSeats.push(updated); if (this.selectedSeats.length === 1) this.startTimer(); this.error = ''; },
        error: () => { this.error = 'Seat is no longer available.'; }
      });
    }
  }

  startTimer() {
    clearInterval(this.timerInterval);
    this.holdTimer = 900;
    this.timerInterval = setInterval(() => { this.holdTimer--; if (this.holdTimer <= 0) { clearInterval(this.timerInterval); this.error = 'Seat hold expired. Please reselect.'; this.selectedSeats = []; } }, 1000);
  }

  formatTimer(): string { return `${Math.floor(this.holdTimer/60)}:${String(this.holdTimer%60).padStart(2,'0')}`; }

  proceed() {
    if (this.selectedSeats.length !== this.passengerCount) { this.error = `Please select exactly ${this.passengerCount} seat(s).`; return; }
    this.bookingState.setSeats(this.selectedSeats);
    this.router.navigate(['/passenger-details']);
  }

  getClassSections(): string[] { return [...new Set(this.seats.map(s => s.seatClass))]; }

  ngOnDestroy() { clearInterval(this.timerInterval); }
}
