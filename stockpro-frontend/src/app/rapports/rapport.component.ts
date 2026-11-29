import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rapport',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Rapports Analytiques & Exports</h2>
      <div class="export-buttons">
        <button class="btn-export pdf" (click)="exporter('PDF')">📄 Télécharger Rapport PDF</button>
        <button class="btn-export excel" (click)="exporter('EXCEL')">📊 Exporter Inventaire Excel</button>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <h3>Rentabilité & Marges Commerciales</h3>
        <p class="stat-main">9 450 000 FCFA</p>
        <span class="stat-desc">Marge brute globale générée sur le trimestre</span>
      </div>
      <div class="stat-card">
        <h3>Taux de Rotation de Stock</h3>
        <p class="stat-main">4.2 rotations / an</p>
        <span class="stat-desc">Produits à plus forte vélocité : Ciment et Fer 12</span>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .export-buttons button { margin-left: 0.75rem; padding: 0.6rem 1rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.875rem; }
    .btn-export.pdf { background: #dc2626; color: #fff; }
    .btn-export.excel { background: #16a34a; color: #fff; }
    .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .stat-card { background: #fff; padding: 1.5rem; border-radius: 10px; border: 1px solid #e2e8f0; }
    .stat-main { font-size: 2rem; font-weight: 800; color: #0f172a; margin: 0.5rem 0; }
    .stat-desc { font-size: 0.8125rem; color: #64748b; }
  `]
})
export class RapportComponent {
  exporter(type: string) {
    alert(`Génération et téléchargement du fichier ${type} en cours depuis le serveur...`);
  }
}
