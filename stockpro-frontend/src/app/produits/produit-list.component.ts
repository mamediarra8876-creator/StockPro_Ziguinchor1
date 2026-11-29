import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-produit-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Catalogue des Produits de Quincaillerie</h2>
      <button class="btn-primary">+ Nouveau Produit</button>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>Réf.</th>
            <th>Nom de l'article</th>
            <th>Catégorie</th>
            <th>Code-Barres</th>
            <th>Prix Achat</th>
            <th>Prix Vente</th>
            <th>Stock Total</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>CIM001</strong></td>
            <td>Ciment SOCOCIM 50kg CPJ 45</td>
            <td>Matériaux</td>
            <td><code>6041001000018</code></td>
            <td>4 000 FCFA</td>
            <td><strong>4 500 FCFA</strong></td>
            <td>455 sacs</td>
            <td><span class="badge in-stock">En Stock</span></td>
          </tr>
          <tr>
            <td><strong>FER012</strong></td>
            <td>Fer à béton Ø 12 mm FeE500 (12m)</td>
            <td>Matériaux</td>
            <td><code>6041001000032</code></td>
            <td>7 500 FCFA</td>
            <td><strong>8 500 FCFA</strong></td>
            <td>215 barres</td>
            <td><span class="badge in-stock">En Stock</span></td>
          </tr>
          <tr>
            <td><strong>PEI001</strong></td>
            <td>Peinture Blanche Seigneurie 20L</td>
            <td>Peinture</td>
            <td><code>6044001000019</code></td>
            <td>32 000 FCFA</td>
            <td><strong>39 000 FCFA</strong></td>
            <td>6 pots (Escale)</td>
            <td><span class="badge low-stock">Seuil Bas</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .btn-primary { background: #2563eb; color: #fff; padding: 0.6rem 1.2rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .table-card { background: #fff; border-radius: 10px; border: 1px solid #e2e8f0; overflow: hidden; }
    .data-table { width: 100%; border-collapse: collapse; text-align: left; }
    .data-table th, .data-table td { padding: 0.85rem 1rem; border-bottom: 1px solid #f1f5f9; font-size: 0.875rem; }
    .data-table th { background: #f8fafc; font-weight: 600; color: #475569; }
    .badge { padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.75rem; font-weight: 700; }
    .badge.in-stock { background: #dcfce7; color: #15803d; }
    .badge.low-stock { background: #fef3c7; color: #b45309; }
  `]
})
export class ProduitListComponent {}
