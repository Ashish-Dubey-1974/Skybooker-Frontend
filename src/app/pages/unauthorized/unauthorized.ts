import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({ standalone: true, selector: 'app-unauthorized', imports: [RouterLink], template: `
  <div style="text-align:center;padding:5rem 1rem">
    <div style="font-size:3rem;margin-bottom:1rem">🚫</div>
    <h1 style="font-size:1.75rem;font-weight:800;color:#1e293b;margin-bottom:0.5rem">Access Denied</h1>
    <p style="color:#64748b;margin-bottom:1.5rem">You don't have permission to view this page.</p>
    <a routerLink="/" class="btn btn-primary">Go Home</a>
  </div>
` })
export class UnauthorizedPage {}
