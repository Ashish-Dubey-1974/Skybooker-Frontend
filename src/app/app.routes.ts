import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

// Shared pages
import { HomePage } from './pages/home/home';
import { LoginPage } from './pages/login/login';
import { RegisterPage } from './pages/register/register';
import { ProfilePage } from './pages/profile/profile';
import { UnauthorizedPage } from './pages/unauthorized/unauthorized';
import { NotFoundPage } from './pages/not-found/not-found';

// Passenger pages
import { FlightsPage } from './pages/flights/flights';
import { FlightDetailPage } from './pages/flight-detail/flight-detail';
import { SeatMapPage } from './pages/seat-map/seat-map';
import { PassengerDetailsPage } from './pages/passenger-details/passenger-details';
import { BookingReviewPage } from './pages/booking-review/booking-review';
import { PaymentPage } from './pages/payment/payment';
import { BookingConfirmationPage } from './pages/booking-confirmation/booking-confirmation';
import { MyBookingsPage } from './pages/my-bookings/my-bookings';
import { BookingDetailPage } from './pages/booking-detail/booking-detail';
import { WebCheckinPage } from './pages/web-checkin/web-checkin';
import { NotificationsPage } from './pages/notifications/notifications';

// Airline Staff pages
import { AirlineDashboardPage } from './pages/airline-dashboard/airline-dashboard';
import { ManageFlightsPage } from './pages/manage-flights/manage-flights';
import { FlightSeatsPage } from './pages/flight-seats/flight-seats';
import { PassengerManifestPage } from './pages/passenger-manifest/passenger-manifest';
import { FlightRevenuePage } from './pages/flight-revenue/flight-revenue';

// Admin pages
import { AdminDashboardPage } from './pages/admin-dashboard/admin-dashboard';
import { ManageUsersPage } from './pages/manage-users/manage-users';
import { ManageAirlinesPage } from './pages/manage-airlines/manage-airlines';
import { ManageAirportsPage } from './pages/manage-airports/manage-airports';
import { AllBookingsPage } from './pages/all-bookings/all-bookings';
import { AllPaymentsPage } from './pages/all-payments/all-payments';
import { PlatformAnalyticsPage } from './pages/platform-analytics/platform-analytics';

export const routes: Routes = [
  // Public
  { path: '', component: HomePage },
  { path: 'login', component: LoginPage },
  { path: 'register', component: RegisterPage },
  { path: 'unauthorized', component: UnauthorizedPage },

  // Authenticated (any role)
  { path: 'profile', component: ProfilePage, canActivate: [authGuard] },
  { path: 'notifications', component: NotificationsPage, canActivate: [authGuard] },
  { path: 'booking/:id', component: BookingDetailPage, canActivate: [authGuard] },
  { path: 'booking-confirmation/:bookingId', component: BookingConfirmationPage, canActivate: [authGuard] },

  // Passenger flow
  { path: 'flights', component: FlightsPage, canActivate: [authGuard] },
  { path: 'flights/:id', component: FlightDetailPage, canActivate: [authGuard] },
  { path: 'seat-map/:flightId', component: SeatMapPage, canActivate: [authGuard], data: { role: 'PASSENGER' } },
  { path: 'passenger-details', component: PassengerDetailsPage, canActivate: [authGuard], data: { role: 'PASSENGER' } },
  { path: 'booking-review', component: BookingReviewPage, canActivate: [authGuard], data: { role: 'PASSENGER' } },
  { path: 'payment/:bookingId', component: PaymentPage, canActivate: [authGuard], data: { role: 'PASSENGER' } },
  { path: 'my-bookings', component: MyBookingsPage, canActivate: [authGuard], data: { role: 'PASSENGER' } },
  { path: 'checkin/:bookingId', component: WebCheckinPage, canActivate: [authGuard], data: { role: 'PASSENGER' } },

  // Airline Staff
  {
    path: 'airline',
    canActivate: [authGuard],
    data: { role: 'AIRLINE_STAFF' },
    children: [
      { path: 'dashboard', component: AirlineDashboardPage },
      { path: 'flights', component: ManageFlightsPage },
      { path: 'flights/:id/seats', component: FlightSeatsPage },
      { path: 'flights/:id/manifest', component: PassengerManifestPage },
      { path: 'flights/:id/revenue', component: FlightRevenuePage },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  // Admin
  {
    path: 'admin',
    canActivate: [authGuard],
    data: { role: 'ADMIN' },
    children: [
      { path: 'dashboard', component: AdminDashboardPage },
      { path: 'users', component: ManageUsersPage },
      { path: 'airlines', component: ManageAirlinesPage },
      { path: 'airports', component: ManageAirportsPage },
      { path: 'bookings', component: AllBookingsPage },
      { path: 'payments', component: AllPaymentsPage },
      { path: 'analytics', component: PlatformAnalyticsPage },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  { path: '**', component: NotFoundPage },
];
