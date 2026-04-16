import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../services/notification';
import { AuthService } from '../../services/auth';
import { NotificationResponse } from '../../models';

@Component({ standalone: true, selector: 'app-notifications', imports: [CommonModule, RouterLink], templateUrl: './notifications.html', styleUrls: ['./notifications.css'] })
export class NotificationsPage implements OnInit {
  private notifService = inject(NotificationService);
  private authService = inject(AuthService);
  notifications: NotificationResponse[] = [];
  loading = true;
  userId = 0;

  ngOnInit() {
    this.userId = +this.authService.currentUser!.userId;
    this.load();
  }

  load() {
    this.notifService.getUserNotifications(this.userId).subscribe({
      next: n => { this.notifications = n.sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()); this.loading = false; },
      error: () => this.loading = false
    });
  }

  markRead(n: NotificationResponse) {
    if (n.isRead) return;
    this.notifService.markAsRead(n.notificationId).subscribe(() => n.isRead = true);
  }

  markAllRead() {
    this.notifService.markAllAsRead(this.userId).subscribe(() => this.notifications.forEach(n => n.isRead = true));
  }

  delete(n: NotificationResponse) {
    this.notifService.deleteNotification(n.notificationId).subscribe(() => {
      this.notifications = this.notifications.filter(x => x.notificationId !== n.notificationId);
    });
  }

  formatDate(dt: string) { return new Date(dt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }

  getTypeIcon(type: string): string {
    const map: any = { BOOKING_CONFIRMED: '✅', FLIGHT_DELAY: '⚠️', GATE_CHANGE: '🚪', CHECKIN_REMINDER: '⏰', BOARDING: '✈️', CANCELLATION: '❌' };
    return map[type] || '🔔';
  }

  get unreadCount() { return this.notifications.filter(n => !n.isRead).length; }
}
