import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-fournisseur-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Annuaire des Fournisseurs Partenaires</h2>
      <button class="btn-primary">+ Nouveau Fournisseur</button>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Raison Sociale</th>
            <th>Contact Téléphonique</th>
            <th>Email</th>
            <th>Adresse</th>
            <th>Secteur d'Activité</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>FOURN-SOCOCIM</strong></td>
            <td>SOCOCIM Industries Sénégal</td>
            <td>+221 33 839 88 88</td>
            <td>contact@sococim.sn</td>
            <td>Rufisque / Dépôt Boutout</td>
            <td>Ciment & Liants</td>
          </tr>
          <tr>
            <td><strong>FOURN-DANGOTE</strong></td>
            <td>Dangote Cement Senegal</td>
            <td>+221 33 869 30 30</td>
            <td>commercial@dangote.sn</td>
            <td>Dakar / Ziguinchor</td>
            <td>Ciment Falcon 42.5</td>
          </tr>
          <tr>
            <td><strong>FOURN-CMC</strong></td>
            <td>Comptoir Métallurgique Casamançais</td>
            <td>+221 33 991 12 34</td>
            <td>info@cmc-ziguinchor.sn</td>
            <td>Quartier Boucotte</td>
            <td>Fer à béton, profilés</td>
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
  `]
})
export class FournisseurListComponent {}
