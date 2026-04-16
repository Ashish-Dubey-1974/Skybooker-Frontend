import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({ standalone: true, selector: 'app-not-found', imports: [RouterLink], template: `
  <div style="text-align:center;padding:5rem 1rem">
    <div style="font-size:5rem;font-weight:900;color:#e2e8f0">404</div>
    <h1 style="font-size:1.75rem;font-weight:800;color:#1e293b;margin-bottom:0.5rem">Page Not Found</h1>
    <p style="color:#64748b;margin-bottom:1.5rem">The page you're looking for doesn't exist.</p>
    <a routerLink="/" class="btn btn-primary">Back to Home</a>
  </div>
` })
export class NotFoundPage {}
