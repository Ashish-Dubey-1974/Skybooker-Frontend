import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnDestroy, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

type GoogleButtonText = 'signin_with' | 'signup_with' | 'continue_with';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentityApi {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        auto_select?: boolean;
        cancel_on_tap_outside?: boolean;
      }) => void;
      renderButton: (parent: HTMLElement, options: {
        theme?: 'outline' | 'filled_blue' | 'filled_black';
        size?: 'large' | 'medium' | 'small';
        shape?: 'rectangular' | 'pill' | 'circle' | 'square';
        text?: GoogleButtonText;
        width?: number;
      }) => void;
      cancel?: () => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentityApi;
  }
}

@Component({
  standalone: true,
  selector: 'app-google-auth-button',
  imports: [CommonModule],
  template: `
    <div #buttonHost class="google-button-host"></div>
    <button
      *ngIf="scriptUnavailable"
      type="button"
      class="google-fallback"
      disabled>
      Google sign-in unavailable
    </button>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      min-height: 44px;
    }

    .google-button-host,
    .google-fallback {
      width: 100%;
    }

    .google-fallback {
      min-height: 44px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      background: #f8fafc;
      color: #475569;
      font-weight: 600;
    }
  `]
})
export class GoogleAuthButtonComponent implements AfterViewInit, OnDestroy {
  @Input() text: GoogleButtonText = 'continue_with';
  @Input() width = 360;
  @Output() credential = new EventEmitter<string>();
  @Output() unavailable = new EventEmitter<string>();
  @ViewChild('buttonHost') private buttonHost?: ElementRef<HTMLElement>;

  protected scriptUnavailable = false;
  private retryHandle?: ReturnType<typeof setTimeout>;
  private readonly zone = inject(NgZone);

  ngAfterViewInit(): void {
    this.renderWhenReady();
  }

  ngOnDestroy(): void {
    if (this.retryHandle) clearTimeout(this.retryHandle);
    window.google?.accounts.id.cancel?.();
  }

  private renderWhenReady(attempt = 0): void {
    if (!environment.googleClientId) {
      this.showUnavailable('Google Client ID is not configured.');
      return;
    }

    if (window.google?.accounts?.id && this.buttonHost?.nativeElement) {
      window.google.accounts.id.initialize({
        client_id: environment.googleClientId,
        auto_select: false,
        cancel_on_tap_outside: true,
        callback: response => this.zone.run(() => {
          if (response.credential) {
            this.credential.emit(response.credential);
          } else {
            this.unavailable.emit('Google did not return a credential.');
          }
        })
      });

      const host = this.buttonHost.nativeElement;
      const renderedWidth = Math.max(220, Math.min(this.width, host.clientWidth || this.width));

      host.innerHTML = '';
      window.google.accounts.id.renderButton(host, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: this.text,
        width: renderedWidth
      });
      return;
    }

    if (attempt >= 50) {
      this.showUnavailable('Google sign-in script did not load.');
      return;
    }

    this.retryHandle = setTimeout(() => this.renderWhenReady(attempt + 1), 100);
  }

  private showUnavailable(message: string): void {
    this.scriptUnavailable = true;
    this.unavailable.emit(message);
  }
}
