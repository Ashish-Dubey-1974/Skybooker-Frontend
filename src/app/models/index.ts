// ── Auth ──────────────────────────────────────────────────
export interface UserProfile {
  userId: number;
  email: string;
  fullName: string;
  phone?: string;
  role: 'PASSENGER' | 'AIRLINE_STAFF' | 'ADMIN';
  provider?: string;
  isActive: boolean;
  passportNumber?: string;
  nationality?: string;
  profilePictureUrl?: string;
  createdAt: string;
  lastLoginAt?: string;
}

// ── Flights ───────────────────────────────────────────────
export interface FlightResponse {
  flightId: number;
  flightNumber: string;
  airlineId: number;
  airlineName: string;
  airlineLogo: string;
  originAirportCode: string;
  originAirportName: string;
  originCity: string;
  destinationAirportCode: string;
  destinationAirportName: string;
  destinationCity: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  durationDisplay: string;
  status: string;
  aircraftType: string;
  availableSeats: number;
  basePrice: number;
  fareClasses: { [key: string]: FareClassInfo };
}

export interface FareClassInfo {
  price: number;
  availableSeats: number;
  baggageAllowance: number;
  isRefundable: boolean;
  cancellationFeePercent: number;
}

export interface FlightSearchParams {
  origin: string;
  dest: string;
  date: string;
  passengers: number;
  class?: string;
  airline?: string;
  maxPrice?: number;
  departureTimeRange?: string;
}

export interface RoundTripResult {
  outbound: FlightResponse[];
  return: FlightResponse[];
}

export interface FlightRevenueDto {
  flightId: number;
  flightNumber: string;
  totalSeats: number;
  bookedSeats: number;
  seatUtilisationPercent: number;
  totalBookings: number;
  totalRevenue: number;
  revenueByClass: { [key: string]: number };
}

export interface FlightCreateDto {
  flightNumber: string;
  airlineId: number;
  originAirportCode: string;
  destinationAirportCode: string;
  departureTime: string;
  arrivalTime: string;
  aircraftType: string;
  totalSeats: number;
  basePrice: number;
}

// ── Seats ─────────────────────────────────────────────────
export interface SeatResponse {
  seatId: number;
  flightId: number;
  seatNumber: string;
  seatClass: string;
  row: number;
  column: string;
  isWindow: boolean;
  isAisle: boolean;
  hasExtraLegroom: boolean;
  status: 'AVAILABLE' | 'HELD' | 'CONFIRMED' | 'BLOCKED';
  priceMultiplier: number;
  heldSince?: string;
  heldByUserId?: number;
}

export interface CreateSeatDto {
  seatNumber: string;
  seatClass: string;
  row: number;
  column: string;
  isWindow: boolean;
  isAisle: boolean;
  hasExtraLegroom: boolean;
  priceMultiplier: number;
}

// ── Bookings ──────────────────────────────────────────────
export interface BookingResponse {
  bookingId: string;
  pnrCode: string;
  userId: number;
  flightId: number;
  returnFlightId?: number;
  tripType: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';
  totalFare: number;
  baseFare: number;
  taxes: number;
  ancillaryCharges: number;
  mealPreference?: string;
  luggageKg: number;
  contactEmail: string;
  contactPhone: string;
  bookedAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
  paymentId?: string;
  flight?: FlightInfo;
  returnFlight?: FlightInfo;
  passengers: PassengerInfo[];
}

export interface FlightInfo {
  flightId: number;
  flightNumber: string;
  airlineName: string;
  originCode: string;
  originName: string;
  destinationCode: string;
  destinationName: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  status: string;
}

export interface FareSummary {
  baseFare: number;
  gst: number;
  fuelSurcharge: number;
  baggageCost: number;
  mealCost: number;
  totalFare: number;
  flightId: number;
  passengerCount: number;
  extraBaggageKg: number;
  hasMeal: boolean;
}

export interface CreateBookingRequest {
  flightId: number;
  returnFlightId?: number;
  passengerCount: number;
  tripType: 'ONE_WAY' | 'ROUND_TRIP';
  mealPreference?: string;
  extraBaggageKg: number;
  contactEmail: string;
  contactPhone: string;
  passengers: PassengerSeatRequest[];
}

export interface PassengerSeatRequest {
  title: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  passportNumber: string;
  nationality: string;
  passportExpiry: string;
  seatId: number;
  seatNumber: string;
  passengerType: 'ADULT' | 'CHILD' | 'INFANT';
  checkedIn?: boolean;
}

// ── Passengers ────────────────────────────────────────────
export interface PassengerResponse {
  passengerId: number;
  bookingId: string;
  title: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  passportNumber: string;
  nationality: string;
  passportExpiry: string;
  seatId?: number;
  seatNumber?: string;
  ticketNumber?: string;
  passengerType: string;
  checkedIn: boolean;
  checkedInAt?: string;
}

export interface PassengerInfo {
  passengerId: number;
  title: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  passportNumber: string;
  nationality: string;
  passportExpiry: string;
  seatId: number;
  seatNumber: string;
  ticketNumber?: string;
  passengerType: string;
  checkedIn?: boolean;
}

// ── Payments ──────────────────────────────────────────────
export interface PaymentResponse {
  paymentId: string;
  bookingId: string;
  userId: number;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  paymentMode: string;
  transactionId?: string;
  paidAt?: string;
  refundedAt?: string;
  refundAmount?: number;
  failureReason?: string;
  createdAt: string;
}

export interface RazorpayOrderResponse {
  orderId: string;
  paymentId: string;
  amount: number;
  currency: string;
  status: string;
}

export interface InitiatePaymentRequest {
  bookingId: string;
  amount: number;
  paymentMode: 'CARD' | 'UPI' | 'NETBANKING' | 'WALLET';
  cardToken?: string;
  vpa?: string;
  bankCode?: string;
}

// ── Notifications ─────────────────────────────────────────
export interface NotificationResponse {
  notificationId: number;
  recipientId: number;
  type: string;
  title: string;
  message: string;
  channel: string;
  relatedBookingId?: string;
  isRead: boolean;
  sentAt: string;
  deliveredAt?: string;
}

// ── Airlines ──────────────────────────────────────────────
export interface AirlineResponse {
  airlineId: number;
  name: string;
  iataCode: string;
  icaoCode: string;
  logoUrl?: string;
  country: string;
  contactEmail?: string;
  contactPhone?: string;
  isActive: boolean;
}

export interface AirportResponse {
  airportId: number;
  name: string;
  iataCode: string;
  icaoCode: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}
