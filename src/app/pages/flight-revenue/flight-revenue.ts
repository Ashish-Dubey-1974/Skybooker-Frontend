import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FlightService } from '../../services/flight';
import { FlightRevenueDto } from '../../models';

@Component({ standalone: true, selector: 'app-flight-revenue', imports: [CommonModule, RouterLink], templateUrl: './flight-revenue.html', styleUrls: ['./flight-revenue.css'] })
export class FlightRevenuePage implements OnInit {
  private route = inject(ActivatedRoute);
  private flightService = inject(FlightService);
  revenue: FlightRevenueDto | null = null;
  loading = true;

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.flightService.getFlightRevenue(id).subscribe({ next: r => { this.revenue = r; this.loading = false; }, error: () => this.loading = false });
  }

  getClassKeys() { return this.revenue ? Object.keys(this.revenue.revenueByClass) : []; }
}
