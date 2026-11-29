import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mouvement-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h2>Caisse Enregistreuse & Vente au Comptoir</h2>
      <span class="vendeur-badge">🛒 Poste Caisse : Ousmane Fall</span>
    </div>

    <div class="caisse-layout">
      <!-- Formulaire de Vente Rapide -->
      <div class="caisse-panel">
        <h3>⚡ Nouvelle Vente Directe</h3>
        <div class="form-group">
          <label>Sélectionner le Produit</label>
          <select class="form-control" [(ngModel)]="selectedProduit">
            <option value="1">Ciment SOCOCIM 50kg (4 500 FCFA - Stock: 80 sacs)</option>
            <option value="2">Ciment Dangote 50kg (4 400 FCFA - Stock: 45 sacs)</option>
            <option value="3">Fer à béton Ø 12 mm (8 500 FCFA - Stock: 35 barres)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Quantité Vendue</label>
          <input type="number" [(ngModel)]="quantite" min="1" class="form-control" />
        </div>
        <div class="form-group">
          <label>Mode de Règlement</label>
          <select class="form-control" [(ngModel)]="modePaiement">
            <option value="ESPECES">💵 Espèces</option>
            <option value="WAVE">🔵 Wave Mobile Money (+221)</option>
            <option value="ORANGE_MONEY">🟠 Orange Money (+221)</option>
          </select>
        </div>
        
        <div class="total-box">
          <span>Montant Total à Payer :</span>
          <strong>{{ quantite * 4500 | number }} FCFA</strong>
        </div>

        <button (click)="validerVente()" class="btn-valider">
          ✅ Valider la Vente & Déduire le Stock
        </button>
      </div>

      <!-- Ticket Fiscal Imprimable -->
      <div class="ticket-panel" *ngIf="ticketGenere">
        <div class="ticket-recu">
          <h4>QUINCAILLERIE STOCKPRO</h4>
          <p>Quartier Escale, Ziguinchor<br>NINEA : 004875923</p>
          <hr>
          <p><strong>N° Reçu :</strong> {{ ticketGenere.num }}<br>
             <strong>Date :</strong> {{ ticketGenere.date | date:'dd/MM/yyyy HH:mm' }}<br>
             <strong>Vendeur :</strong> Ousmane Fall</p>
          <hr>
          <div class="ticket-ligne">
            <span>{{ quantite }}x Ciment SOCOCIM 50kg</span>
            <strong>{{ quantite * 4500 | number }} FCFA</strong>
          </div>
          <hr>
          <div class="ticket-total">
            <span>TOTAL PAYÉ :</span>
            <span>{{ quantite * 4500 | number }} FCFA</span>
          </div>
          <p class="ticket-reglement">Mode : {{ modePaiement }}</p>
          <p class="ticket-footer">Merci de votre confiance !<br>Marchandises vérifiées au comptoir.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .caisse-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
    .caisse-panel, .ticket-panel { background: #fff; padding: 1.5rem; border-radius: 10px; border: 1px solid #e2e8f0; }
    .form-group { margin-bottom: 1rem; }
    .form-control { width: 100%; padding: 0.6rem; border: 1px solid #cbd5e1; border-radius: 6px; }
    .total-box { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 1rem; border-radius: 8px; margin: 1.5rem 0; display: flex; justify-content: space-between; font-size: 1.125rem; color: #166534; }
    .btn-valider { width: 100%; padding: 0.85rem; background: #16a34a; color: #fff; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; }
    .ticket-recu { background: #f8fafc; border: 1px dashed #64748b; padding: 1.5rem; font-family: monospace; font-size: 0.875rem; text-align: center; }
    .ticket-ligne, .ticket-total { display: flex; justify-content: space-between; margin: 0.5rem 0; }
    .ticket-total { font-weight: 800; font-size: 1rem; }
  `]
})
export class MouvementListComponent {
  selectedProduit = '1';
  quantite = 5;
  modePaiement = 'ESPECES';
  ticketGenere: any = null;

  validerVente() {
    this.ticketGenere = {
      num: 'REC-2026-' + Math.floor(1000 + Math.random() * 9000),
      date: new Date()
    };
  }
}
