// AFTER
import { ErrorHandler, Injectable, Injector, NgZone } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class GlobalErrorHandler implements ErrorHandler {
  constructor(private injector: Injector, private zone: NgZone) {}

  handleError(error: any): void {
    // Only log — never break the change detection cycle by throwing from here
    console.error('[GlobalErrorHandler]', error);

    // Handle HTTP 401 inside NgZone so navigation works
    const originalError = error?.rejection ?? error;
    if (originalError?.status === 401) {
      this.zone.run(() => {
        try {
          const router = this.injector.get(Router);
          router.navigate(['/login']);
        } catch {}
      });
    }
  }
}