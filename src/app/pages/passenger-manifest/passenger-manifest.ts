import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';
import { NotificationService } from '../../services/notification';
import { BookingResponse } from '../../models';

@Component({ standalone: true, selector: 'app-passenger-manifest', imports: [CommonModule, FormsModule, RouterLink], templateUrl: './passenger-manifest.html', styleUrls: ['./passenger-manifest.css'] })
export class PassengerManifestPage implements OnInit {
  private route = inject(ActivatedRoute);
  private bookingService = inject(BookingService);
  private notifService = inject(NotificationService);
  bookings: BookingResponse[] = [];
  flightId = 0;
  loading = true;
  alertMsg = '';
  alertSent = false;

  ngOnInit() {
    this.flightId = +this.route.snapshot.paramMap.get('id')!;
    this.bookingService.getBookingsByFlight(this.flightId).subscribe({ next: b => { this.bookings = b; this.loading = false; }, error: () => this.loading = false });
  }

  sendAlert() {
    if (!this.alertMsg) return;
    const recipientIds = this.bookings.map(b => b.userId);
    this.notifService.sendBulkNotification({ recipientIds, title: 'Flight Alert', message: this.alertMsg, type: 'FLIGHT_DELAY', channel: 'APP' }).subscribe({
      next: () => { this.alertSent = true; this.alertMsg = ''; },
      error: () => {}
    });
  }

  get totalPassengers() { return this.bookings.reduce((s, b) => s + (b.passengers?.length || 0), 0); }
  get checkedIn() { return this.bookings.reduce((s, b) => s + (b.passengers?.filter((p: any) => p.checkedIn)?.length || 0), 0); }
}
