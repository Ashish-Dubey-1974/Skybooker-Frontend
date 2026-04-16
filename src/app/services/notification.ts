import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { NotificationResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private base = environment.notificationsApiUrl;
  private notifications = new BehaviorSubject<NotificationResponse[]>([]);

  constructor(private http: HttpClient) {}

  addNotification(type: string, title: string, message: string, relatedBookingId?: string): void {
    this.http.post<NotificationResponse>(`${this.base}/me`, {
      type,
      title,
      message,
      relatedBookingId
    }).subscribe({
      next: notification => this.notifications.next([notification, ...this.notifications.value]),
      error: () => {}
    });
  }

  getUserNotifications(_userId?: number): Observable<NotificationResponse[]> {
    return this.http.get<NotificationResponse[]>(this.base).pipe(
      tap(notifications => this.notifications.next(notifications))
    );
  }

  getUnreadCount(_userId?: number): Observable<{ unreadCount: number }> {
    return this.http.get<{ unreadCount: number }>(`${this.base}/unread-count`);
  }

  markAsRead(notificationId: number): Observable<void> {
    return this.http.put<void>(`${this.base}/${notificationId}/read`, {}).pipe(
      tap(() => this.notifications.next(
        this.notifications.value.map(n =>
          n.notificationId === notificationId ? { ...n, isRead: true } : n
        )
      ))
    );
  }

  markAllAsRead(_userId?: number): Observable<void> {
    return this.http.put<void>(`${this.base}/mark-all-read`, {}).pipe(
      tap(() => this.notifications.next(
        this.notifications.value.map(n => ({ ...n, isRead: true }))
      ))
    );
  }

  deleteNotification(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`).pipe(
      tap(() => this.notifications.next(
        this.notifications.value.filter(n => n.notificationId !== id)
      ))
    );
  }

  sendBulkNotification(dto: any): Observable<void> {
    return this.http.post<void>(`${this.base}/send-bulk`, dto);
  }

  getAllNotifications(): Observable<NotificationResponse[]> {
    return this.getUserNotifications();
  }
}
