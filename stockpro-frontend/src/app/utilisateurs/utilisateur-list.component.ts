import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-utilisateur-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Administration des Utilisateurs & Rôles</h2>
      <button class="btn-primary">+ Nouvel Utilisateur</button>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>Nom & Prénom</th>
            <th>Email Professionnel</th>
            <th>Numéro Téléphone</th>
            <th>Rôle Système</th>
            <th>Statut du Compte</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>DIOP Mamadou</strong></td>
            <td>admin@stockpro.sn</td>
            <td>+221 77 123 45 67</td>
            <td><span class="badge admin">👑 Administrateur</span></td>
            <td><span class="status-active">Actif</span></td>
            <td><button class="btn-edit">Modifier</button></td>
          </tr>
          <tr>
            <td><strong>SOW Fatou</strong></td>
            <td>gestionnaire@stockpro.sn</td>
            <td>+221 78 234 56 78</td>
            <td><span class="badge gestionnaire">📋 Gestionnaire Stock</span></td>
            <td><span class="status-active">Actif</span></td>
            <td><button class="btn-edit">Modifier</button></td>
          </tr>
          <tr>
            <td><strong>FALL Ousmane</strong></td>
            <td>vendeur@stockpro.sn</td>
            <td>+221 76 345 67 89</td>
            <td><span class="badge vendeur">🛒 Vendeur Commercial</span></td>
            <td><span class="status-active">Actif</span></td>
            <td><button class="btn-edit">Modifier</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .btn-primary { background: #2563eb; color: #fff; padding: 0.6rem 1.2rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .table-card { background: #fff; border-radius: 10px; border: 1px solid #e2e8f0; }
    .data-table { width: 100%; border-collapse: collapse; text-align: left; }
    .data-table th, .data-table td { padding: 0.85rem 1rem; border-bottom: 1px solid #f1f5f9; font-size: 0.875rem; }
    .badge { padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; }
    .badge.admin { background: #f5f3ff; color: #7c3aed; }
    .badge.gestionnaire { background: #eff6ff; color: #1d4ed8; }
    .badge.vendeur { background: #f0fdf4; color: #15803d; }
    .status-active { color: #16a34a; font-weight: 600; }
    .btn-edit { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 0.25rem 0.6rem; border-radius: 4px; cursor: pointer; font-size: 0.75rem; }
  `]
})
export class UtilisateurListComponent {}
