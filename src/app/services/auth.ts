import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  userId: number;           // FIX: was string, backend returns int
  email: string;
  fullName: string;
  role: 'PASSENGER' | 'AIRLINE_STAFF' | 'ADMIN';
  phone?: string;
  passportNumber?: string;
  nationality?: string;
  profilePictureUrl?: string;
  isActive?: boolean;
  provider?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// FIX: Added confirmPassword (required by backend RegisterDto [Compare] validation)
// FIX: Removed 'role' — backend RegisterDto has no Role field; all new users default to PASSENGER
export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;   // ← REQUIRED by backend
  fullName: string;
  phone?: string;
  nationality?: string;
}

export interface AuthResponse {
  token: string;
  tokenType?: string;
  expiresAt?: string;
  user: User;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      try {
        this.currentUserSubject.next(JSON.parse(user));
      } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get token(): string | null {
    return localStorage.getItem('token');
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.authApiUrl}/login`, credentials)
      .pipe(
        tap(response => this.storeSession(response))
      );
  }

  register(userData: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${environment.authApiUrl}/register`, userData);
  }

  loginWithGoogle(idToken: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.authApiUrl}/google`, { idToken })
      .pipe(
        tap(response => this.storeSession(response))
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  hasRole(role: string): boolean {
    return this.currentUser?.role === role;
  }

  updateProfile(profileData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${environment.authApiUrl}/profile`, profileData)
      .pipe(
        tap(user => {
          localStorage.setItem('user', JSON.stringify(user));
          this.currentUserSubject.next(user);
        })
      );
  }

  changePassword(currentPassword: string, newPassword: string, confirmNewPassword: string): Observable<any> {
    return this.http.put(`${environment.authApiUrl}/password`, {
      currentPassword,
      newPassword,
      confirmNewPassword
    });
  }

  private storeSession(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
  }
}
