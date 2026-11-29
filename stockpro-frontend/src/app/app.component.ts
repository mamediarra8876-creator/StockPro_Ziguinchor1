import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <div class="stockpro-layout">
      <app-navbar></app-navbar>
      <main class="container py-4">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .stockpro-layout {
      min-height: 100vh;
      background-color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 1.5rem;
    }
  `]
})
export class AppComponent {
  title = 'StockPro Ziguinchor';
}
