import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { FlightResponse, SeatResponse, PassengerSeatRequest, FareSummary } from '../models';

@Injectable({ providedIn: 'root' })
export class BookingStateService {
  private selectedFlight = new BehaviorSubject<FlightResponse | null>(null);
  private selectedReturnFlight = new BehaviorSubject<FlightResponse | null>(null);
  private selectedSeats = new BehaviorSubject<SeatResponse[]>([]);
  private passengers = new BehaviorSubject<PassengerSeatRequest[]>([]);
  private fareSummary = new BehaviorSubject<FareSummary | null>(null);
  private tripType = new BehaviorSubject<'ONE_WAY' | 'ROUND_TRIP'>('ONE_WAY');
  private passengerCount = new BehaviorSubject<number>(1);
  private selectedClass = new BehaviorSubject<string>('Economy');
  private extraBaggageKg = new BehaviorSubject<number>(0);
  private mealPreference = new BehaviorSubject<string>('');

  selectedFlight$ = this.selectedFlight.asObservable();
  selectedReturnFlight$ = this.selectedReturnFlight.asObservable();
  selectedSeats$ = this.selectedSeats.asObservable();
  passengers$ = this.passengers.asObservable();
  fareSummary$ = this.fareSummary.asObservable();
  tripType$ = this.tripType.asObservable();
  passengerCount$ = this.passengerCount.asObservable();
  selectedClass$ = this.selectedClass.asObservable();
  extraBaggageKg$ = this.extraBaggageKg.asObservable();
  mealPreference$ = this.mealPreference.asObservable();

  setFlight(f: FlightResponse) { this.selectedFlight.next(f); }
  setReturnFlight(f: FlightResponse | null) { this.selectedReturnFlight.next(f); }
  setSeats(s: SeatResponse[]) { this.selectedSeats.next(s); }
  setPassengers(p: PassengerSeatRequest[]) { this.passengers.next(p); }
  setFareSummary(f: FareSummary) { this.fareSummary.next(f); }
  setTripType(t: 'ONE_WAY' | 'ROUND_TRIP') { this.tripType.next(t); }
  setPassengerCount(n: number) { this.passengerCount.next(n); }
  setSelectedClass(c: string) { this.selectedClass.next(c); }
  setExtraBaggageKg(n: number) { this.extraBaggageKg.next(n); }
  setMealPreference(m: string) { this.mealPreference.next(m); }

  getFlight(): FlightResponse | null { return this.selectedFlight.value; }
  getReturnFlight(): FlightResponse | null { return this.selectedReturnFlight.value; }
  getSeats(): SeatResponse[] { return this.selectedSeats.value; }
  getPassengers(): PassengerSeatRequest[] { return this.passengers.value; }
  getFareSummary(): FareSummary | null { return this.fareSummary.value; }
  getTripType(): 'ONE_WAY' | 'ROUND_TRIP' { return this.tripType.value; }
  getPassengerCount(): number { return this.passengerCount.value; }
  getSelectedClass(): string { return this.selectedClass.value; }
  getExtraBaggageKg(): number { return this.extraBaggageKg.value; }
  getMealPreference(): string { return this.mealPreference.value; }

  clearAll() {
    this.selectedFlight.next(null);
    this.selectedReturnFlight.next(null);
    this.selectedSeats.next([]);
    this.passengers.next([]);
    this.fareSummary.next(null);
    this.tripType.next('ONE_WAY');
    this.passengerCount.next(1);
    this.selectedClass.next('Economy');
    this.extraBaggageKg.next(0);
    this.mealPreference.next('');
  }
}
