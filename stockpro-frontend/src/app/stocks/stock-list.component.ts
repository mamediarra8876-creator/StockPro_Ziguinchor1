import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-stock-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h2>Gestion Multi-Dépôts & Transferts</h2>
      <button class="btn-primary" (click)="toggleTransfertModal()">🔄 Nouveau Transfert Inter-Dépôts</button>
    </div>

    <!-- Dépôts Ziguinchor -->
    <div class="depots-summary">
      <div class="depot-box">
        <h3>Entrepôt Central Boutout</h3>
        <p class="depot-loc">Zone Industrielle Boutout</p>
        <div class="depot-val">35 400 000 FCFA</div>
        <span class="badge">Dépôt Stockage Lourd</span>
      </div>
      <div class="depot-box">
        <h3>Magasin Central Escale</h3>
        <p class="depot-loc">Rue du Commerce, Quartier Escale</p>
        <div class="depot-val">9 800 000 FCFA</div>
        <span class="badge comptoir">Point de Vente Comptoir</span>
      </div>
      <div class="depot-box">
        <h3>Boutique Marché Tilène</h3>
        <p class="depot-loc">Marché Tilène, Ziguinchor</p>
        <div class="depot-val">3 000 000 FCFA</div>
        <span class="badge annexe">Dépôt Annexe</span>
      </div>
    </div>

    <div class="table-card">
      <h3>Inventaire Physique par Emplacement</h3>
      <table class="data-table">
        <thead>
          <tr>
            <th>Article</th>
            <th>Entrepôt Boutout</th>
            <th>Magasin Escale</th>
            <th>Boutique Tilène</th>
            <th>Stock Total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Ciment SOCOCIM 50kg</strong></td>
            <td>350 sacs</td>
            <td>80 sacs</td>
            <td>25 sacs</td>
            <td><strong>455 sacs</strong></td>
          </tr>
          <tr>
            <td><strong>Fer à béton Ø 12 mm</strong></td>
            <td>180 barres</td>
            <td>35 barres</td>
            <td>0</td>
            <td><strong>215 barres</strong></td>
          </tr>
          <tr>
            <td><strong>Peinture Blanche 20L</strong></td>
            <td>25 pots</td>
            <td><span class="text-danger">6 pots (Alerte !)</span></td>
            <td>0</td>
            <td><strong>31 pots</strong></td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .btn-primary { background: #2563eb; color: #fff; padding: 0.6rem 1.2rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .depots-summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .depot-box { background: #fff; padding: 1.5rem; border-radius: 10px; border: 1px solid #e2e8f0; }
    .depot-loc { font-size: 0.8125rem; color: #64748b; margin: 0.25rem 0; }
    .depot-val { font-size: 1.5rem; font-weight: 800; color: #0f172a; margin: 0.75rem 0; }
    .badge { background: #f1f5f9; padding: 0.25rem 0.5rem; border-radius: 6px; font-size: 0.75rem; font-weight: 600; }
    .badge.comptoir { background: #e0f2fe; color: #0369a1; }
    .badge.annexe { background: #fef3c7; color: #b45309; }
    .table-card { background: #fff; padding: 1.5rem; border-radius: 10px; border: 1px solid #e2e8f0; }
    .data-table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    .data-table th, .data-table td { padding: 0.75rem; border-bottom: 1px solid #f1f5f9; text-align: left; font-size: 0.875rem; }
    .text-danger { color: #dc2626; font-weight: 700; }
  `]
})
export class StockListComponent {
  isModalOpen = false;
  toggleTransfertModal() { this.isModalOpen = !this.isModalOpen; }
}
