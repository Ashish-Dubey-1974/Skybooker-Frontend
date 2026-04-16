import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth';
import { NotificationService } from '../../services/notification';
import { catchError, of } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-header',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
})
export class Header implements OnInit {
  private authService = inject(AuthService);
  private notifService = inject(NotificationService);
  private router = inject(Router);
  public currentUser$ = this.authService.currentUser$;
  public unreadCount = 0;
  public menuOpen = false;

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.notifService.getUnreadCount(+user.userId).pipe(catchError(() => of({ unreadCount: 0 }))).subscribe(r => this.unreadCount = r.unreadCount);
      } else {
        this.unreadCount = 0;
      }
    });
  }

  logout(): void { this.authService.logout(); this.router.navigate(['/login']); }
  toggleMenu() { this.menuOpen = !this.menuOpen; }
}
