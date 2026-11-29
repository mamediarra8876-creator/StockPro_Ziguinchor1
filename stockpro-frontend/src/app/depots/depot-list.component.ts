import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-depot-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Dépôts & Magasins Physiques (Ziguinchor)</h2>
      <button class="btn-primary">+ Ajouter un Dépôt</button>
    </div>

    <div class="depots-list">
      <div class="depot-item">
        <div class="depot-info">
          <h4>Entrepôt Central Boutout</h4>
          <p>Zone Industrielle de Boutout • Dépôt de Stockage Principal</p>
        </div>
        <span class="status-active">Actif</span>
      </div>
      <div class="depot-item">
        <div class="depot-info">
          <h4>Magasin Central Escale</h4>
          <p>Rue du Commerce, Quartier Escale • Ventes Comptoir & Caisse</p>
        </div>
        <span class="status-active">Actif</span>
      </div>
      <div class="depot-item">
        <div class="depot-info">
          <h4>Boutique Quincaillerie Tilène</h4>
          <p>Marché Tilène • Point de Distribution Annexe</p>
        </div>
        <span class="status-active">Actif</span>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .btn-primary { background: #2563eb; color: #fff; padding: 0.6rem 1.2rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .depots-list { display: flex; flex-direction: column; gap: 1rem; }
    .depot-item { display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 1.25rem; border-radius: 8px; border: 1px solid #e2e8f0; }
    .depot-info h4 { margin: 0 0 0.25rem 0; color: #0f172a; }
    .depot-info p { margin: 0; font-size: 0.8125rem; color: #64748b; }
    .status-active { background: #dcfce7; color: #15803d; padding: 0.25rem 0.6rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; }
  `]
})
export class DepotListComponent {}
