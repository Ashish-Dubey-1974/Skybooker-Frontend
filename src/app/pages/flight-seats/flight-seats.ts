import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SeatService } from '../../services/seat';
import { SeatResponse, CreateSeatDto } from '../../models';

@Component({ standalone: true, selector: 'app-flight-seats', imports: [CommonModule, FormsModule, RouterLink], templateUrl: './flight-seats.html', styleUrls: ['./flight-seats.css'] })
export class FlightSeatsPage implements OnInit {
  private route = inject(ActivatedRoute);
  private seatService = inject(SeatService);
  seats: SeatResponse[] = [];
  flightId = 0;
  loading = true;
  showForm = false;
  error = '';
  success = '';
  bulkForm = { seatClass: 'Economy', rows: 20, columns: 'ABCDEF', priceMultiplier: 1.0 };

  ngOnInit() {
    this.flightId = +this.route.snapshot.paramMap.get('id')!;
    this.load();
  }

  load() {
    this.seatService.getSeatMap(this.flightId).subscribe({ next: s => { this.seats = s; this.loading = false; }, error: () => this.loading = false });
  }

  generateBulkSeats() {
    const cols = this.bulkForm.columns.split('');
    const dtos: CreateSeatDto[] = [];
    const firstRow = this.seats.length ? Math.max(...this.seats.map(s => s.row)) + 1 : 1;

    for (let offset = 0; offset < this.bulkForm.rows; offset++) {
      const row = firstRow + offset;
      cols.forEach((col, i) => {
        dtos.push({
          seatNumber: `${row}${col}`,
          seatClass: this.bulkForm.seatClass,
          row,
          column: col,
          isWindow: i === 0 || i === cols.length - 1,
          isAisle: i === 2 || i === 3,
          hasExtraLegroom: offset < 3,
          priceMultiplier: this.bulkForm.priceMultiplier
        });
      });
    }
    this.seatService.addSeats(this.flightId, dtos).subscribe({
      next: () => { this.success = `${dtos.length} ${this.bulkForm.seatClass} seats added from row ${firstRow}.`; this.showForm = false; this.load(); },
      error: err => this.error = err?.error?.message || 'Failed to add seats. Try adding a new class after existing rows.'
    });
  }

  updateSeat(seat: SeatResponse) {
    this.seatService.updateSeat(seat.seatId, { priceMultiplier: seat.priceMultiplier }).subscribe({ next: () => this.success = 'Seat updated.', error: () => this.error = 'Update failed.' });
  }

  get classGroups(): string[] { return [...new Set(this.seats.map(s => s.seatClass))]; }
  getByClass(cls: string) { return this.seats.filter(s => s.seatClass === cls); }
}
