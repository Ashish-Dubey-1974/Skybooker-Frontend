import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AirlineService } from '../../services/airline';
import { AirlineResponse } from '../../models';

@Component({ standalone: true, selector: 'app-manage-airlines', imports: [CommonModule, FormsModule], templateUrl: './manage-airlines.html', styleUrls: ['./manage-airlines.css'] })
export class ManageAirlinesPage implements OnInit {
  private airlineService = inject(AirlineService);
  airlines: AirlineResponse[] = [];
  loading = true;
  showForm = false;
  editAirline: AirlineResponse | null = null;
  error = '';
  success = '';
  form: any = { name: '', iataCode: '', icaoCode: '', country: '', contactEmail: '', contactPhone: '', logoUrl: '' };

  ngOnInit() { this.load(); }

  load() { this.airlineService.getAllAirlines().subscribe({ next: a => { this.airlines = a; this.loading = false; }, error: () => this.loading = false }); }

  save() {
    const obs = this.editAirline ? this.airlineService.updateAirline(this.editAirline.airlineId, this.form) : this.airlineService.createAirline(this.form);
    obs.subscribe({ next: () => { this.success = 'Airline saved.'; this.showForm = false; this.editAirline = null; this.load(); }, error: err => this.error = err?.error?.message || 'Save failed.' });
  }

  edit(a: AirlineResponse) { this.editAirline = a; this.form = { ...a }; this.showForm = true; }

  deactivate(a: AirlineResponse) {
    this.airlineService.deactivateAirline(a.airlineId).subscribe({ next: () => { a.isActive = false; this.success = `${a.name} deactivated.`; }, error: err => this.error = err?.error?.message || 'Failed.' });
  }

  reactivate(a: AirlineResponse) {
    this.airlineService.reactivateAirline(a.airlineId).subscribe({ next: () => { a.isActive = true; this.success = `${a.name} reactivated.`; }, error: err => this.error = err?.error?.message || 'Failed.' });
  }
}
