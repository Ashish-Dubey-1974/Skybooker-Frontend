import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AirlineService } from '../../services/airline';
import { AirportResponse } from '../../models';

@Component({ standalone: true, selector: 'app-manage-airports', imports: [CommonModule, FormsModule], templateUrl: './manage-airports.html', styleUrls: ['./manage-airports.css'] })
export class ManageAirportsPage implements OnInit {
  private airlineService = inject(AirlineService);
  airports: AirportResponse[] = [];
  filtered: AirportResponse[] = [];
  loading = true;
  showForm = false;
  editAirport: AirportResponse | null = null;
  error = '';
  success = '';
  searchQuery = '';
  form: any = { name: '', iataCode: '', icaoCode: '', city: '', country: '', latitude: 0, longitude: 0, timezone: '' };

  ngOnInit() { this.load(); }

  load() { this.airlineService.getAllAirports().subscribe({ next: a => { this.airports = a; this.filtered = a; this.loading = false; }, error: () => this.loading = false }); }

  applyFilter() { this.filtered = this.airports.filter(a => a.name.toLowerCase().includes(this.searchQuery.toLowerCase()) || a.iataCode.toLowerCase().includes(this.searchQuery.toLowerCase()) || a.city.toLowerCase().includes(this.searchQuery.toLowerCase())); }

  save() {
    const obs = this.editAirport ? this.airlineService.updateAirport(this.editAirport.airportId, this.form) : this.airlineService.createAirport(this.form);
    obs.subscribe({ next: () => { this.success = 'Airport saved.'; this.showForm = false; this.editAirport = null; this.load(); }, error: err => this.error = err?.error?.message || 'Save failed.' });
  }

  edit(a: AirportResponse) { this.editAirport = a; this.form = { ...a }; this.showForm = true; }
}
