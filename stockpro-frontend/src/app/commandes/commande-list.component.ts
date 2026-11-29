import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-commande-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Bons de Commande Fournisseurs</h2>
      <button class="btn-primary">+ Nouveau Bon de Commande</button>
    </div>

    <!-- Cycle des 4 états -->
    <div class="lifecycle-banner">
      <div class="step active">1. Brouillon</div>
      <div class="arrow">➜</div>
      <div class="step active">2. Validé</div>
      <div class="arrow">➜</div>
      <div class="step">3. Reçu (Stock +)</div>
      <div class="arrow">➜</div>
      <div class="step">4. Soldé (Wave)</div>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>N° Commande</th>
            <th>Fournisseur</th>
            <th>Montant Total</th>
            <th>Date Émission</th>
            <th>Statut</th>
            <th>Actions de Cycle</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>BC-2026-0001</strong></td>
            <td>SOCOCIM Industries Sénégal</td>
            <td>800 000 FCFA</td>
            <td>18/11/2026</td>
            <td><span class="badge status-valide">Validé</span></td>
            <td>
              <button class="btn-action receptionner">📦 Réceptionner (Stock +)</button>
              <button class="btn-action wave">🔵 Payer Wave</button>
            </td>
          </tr>
          <tr>
            <td><strong>BC-2026-0002</strong></td>
            <td>Seigneurie Peintures Sénégal</td>
            <td>480 000 FCFA</td>
            <td>14/11/2026</td>
            <td><span class="badge status-solde">Soldé</span></td>
            <td>
              <span class="text-muted">Payé via Wave (WAVE-SN-TX-98741)</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .btn-primary { background: #2563eb; color: #fff; padding: 0.6rem 1.2rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .lifecycle-banner { display: flex; align-items: center; justify-content: center; background: #fff; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid #e2e8f0; }
    .step { padding: 0.4rem 0.8rem; border-radius: 6px; font-size: 0.8125rem; font-weight: 700; background: #f1f5f9; color: #64748b; }
    .step.active { background: #dbeafe; color: #1d4ed8; }
    .arrow { margin: 0 0.5rem; color: #94a3b8; font-weight: 800; }
    .table-card { background: #fff; border-radius: 10px; border: 1px solid #e2e8f0; }
    .data-table { width: 100%; border-collapse: collapse; text-align: left; }
    .data-table th, .data-table td { padding: 0.85rem 1rem; border-bottom: 1px solid #f1f5f9; font-size: 0.875rem; }
    .badge { padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; }
    .status-valide { background: #dbeafe; color: #1d4ed8; }
    .status-solde { background: #dcfce7; color: #15803d; }
    .btn-action { margin-right: 0.5rem; padding: 0.35rem 0.65rem; border: none; border-radius: 4px; font-size: 0.75rem; cursor: pointer; font-weight: 600; }
    .btn-action.receptionner { background: #fef3c7; color: #b45309; }
    .btn-action.wave { background: #eff6ff; color: #2563eb; }
    .text-muted { font-size: 0.75rem; color: #64748b; }
  `]
})
export class CommandeListComponent {}
