import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-card">
        <h2>Connexion StockPro</h2>
        <p class="subtitle">Sélectionnez un rôle pour tester la plateforme</p>
        
        <form (ngSubmit)="login()">
          <div class="form-group">
            <label>Adresse E-mail</label>
            <input type="email" [(ngModel)]="email" name="email" class="form-control" />
          </div>
          <div class="form-group">
            <label>Mot de passe</label>
            <input type="password" [(ngModel)]="motDePasse" name="motDePasse" class="form-control" />
          </div>
          <button type="submit" class="btn-submit">Se connecter</button>
        </form>

        <div class="quick-demo-buttons">
          <p class="demo-title">Connexion rapide démo (3 rôles) :</p>
          <button (click)="setRole('admin@stockpro.sn')" class="btn-demo admin">👑 Administrateur</button>
          <button (click)="setRole('gestionnaire@stockpro.sn')" class="btn-demo gestionnaire">📋 Gestionnaire Stock</button>
          <button (click)="setRole('vendeur@stockpro.sn')" class="btn-demo vendeur">🛒 Vendeur (Caisse)</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper { display: flex; justify-content: center; align-items: center; min-height: 70vh; }
    .login-card { background: #fff; padding: 2.5rem; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); width: 100%; max-width: 420px; }
    .form-group { margin-bottom: 1.25rem; }
    .form-control { width: 100%; padding: 0.625rem; border: 1px solid #cbd5e1; border-radius: 6px; }
    .btn-submit { width: 100%; padding: 0.75rem; background: #2563eb; color: #fff; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; }
    .quick-demo-buttons { margin-top: 1.5rem; border-top: 1px solid #e2e8f0; padding-top: 1rem; }
    .btn-demo { width: 100%; margin-bottom: 0.5rem; padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 6px; cursor: pointer; background: #f8fafc; text-align: left; }
    .btn-demo.admin { border-color: #c4b5fd; color: #6d28d9; }
    .btn-demo.gestionnaire { border-color: #bfdbfe; color: #1d4ed8; }
    .btn-demo.vendeur { border-color: #bbf7d0; color: #15803d; }
  `]
})
export class LoginComponent {
  email = 'admin@stockpro.sn';
  motDePasse = 'Admin123!';

  constructor(private router: Router) {}

  setRole(targetEmail: string) {
    this.email = targetEmail;
    this.login();
  }

  login() {
    this.router.navigate(['/dashboard']);
  }
}
