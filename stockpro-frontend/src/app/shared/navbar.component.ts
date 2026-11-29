import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="navbar-brand">
        <span class="logo-icon">🏗️</span>
        <span class="brand-title">StockPro <strong>Ziguinchor</strong></span>
      </div>
      <nav class="nav-links">
        <a routerLink="/dashboard" routerLinkActive="active">📊 Tableau de bord</a>
        <a routerLink="/produits" routerLinkActive="active">📦 Produits</a>
        <a routerLink="/stocks" routerLinkActive="active">🏢 Dépôts & Stocks</a>
        <a routerLink="/mouvements" routerLinkActive="active">⚡ Caisse & Ventes</a>
        <a routerLink="/commandes" routerLinkActive="active">🚚 Commandes</a>
        <a routerLink="/alertes" routerLinkActive="active">🔔 Alertes</a>
        <a routerLink="/rapports" routerLinkActive="active">📈 Rapports</a>
        <a routerLink="/utilisateurs" routerLinkActive="active">👥 Utilisateurs</a>
      </nav>
      <div class="user-profile">
        <span class="badge-role">👑 ADMIN</span>
        <button class="btn-logout" routerLink="/auth/login">Déconnexion</button>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 2rem;
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .brand-title { font-size: 1.125rem; color: #0f172a; }
    .nav-links a {
      margin: 0 0.5rem;
      text-decoration: none;
      color: #64748b;
      font-weight: 500;
      font-size: 0.875rem;
      padding: 0.5rem 0.75rem;
      border-radius: 6px;
    }
    .nav-links a.active, .nav-links a:hover {
      color: #2563eb;
      background: #eff6ff;
    }
    .badge-role {
      background: #f5f3ff;
      color: #7c3aed;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 700;
      margin-right: 0.5rem;
    }
    .btn-logout {
      background: #fee2e2;
      color: #dc2626;
      border: none;
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      cursor: pointer;
    }
  `]
})
export class NavbarComponent {}
