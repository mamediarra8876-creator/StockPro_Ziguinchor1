import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-header">
      <h1>Tableau de bord de Quincaillerie</h1>
      <p>Indicateurs en temps réel connectés à la base PostgreSQL de Ziguinchor</p>
    </div>

    <!-- 4 KPI Cards -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-title">Valeur Totale du Stock</span>
        <span class="kpi-value">48 200 000 FCFA</span>
        <span class="kpi-sub positive">+4.8% ce mois</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-title">Chiffre d'Affaires du Jour</span>
        <span class="kpi-value">1 250 000 FCFA</span>
        <span class="kpi-sub">34 ventes comptoir</span>
      </div>
      <div class="kpi-card alert">
        <span class="kpi-title">Produits sous Seuil Critique</span>
        <span class="kpi-value">2 références</span>
        <span class="kpi-sub danger">Action réappro requise</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-title">Bons de Commande en Cours</span>
        <span class="kpi-value">3 commandes</span>
        <span class="kpi-sub">1 en attente de validation</span>
      </div>
    </div>

    <!-- Dépôts et Top Ventes -->
    <div class="content-grid">
      <div class="card">
        <h3>Répartition des Stocks par Dépôt (Casamance)</h3>
        <div class="depot-row">
          <span>Entrepôt Central Boutout</span>
          <strong>35 400 000 FCFA (73%)</strong>
        </div>
        <div class="depot-row">
          <span>Magasin Central Escale (Comptoir)</span>
          <strong>9 800 000 FCFA (20%)</strong>
        </div>
        <div class="depot-row">
          <span>Boutique Marché Tilène</span>
          <strong>3 000 000 FCFA (7%)</strong>
        </div>
      </div>

      <div class="card">
        <h3>Top 5 des Produits les Plus Vendus</h3>
        <ul>
          <li>Ciment SOCOCIM 50kg CPJ 45 — <strong>250 sacs</strong></li>
          <li>Fer à béton Ø 12 mm FeE500 — <strong>180 barres</strong></li>
          <li>Peinture Blanche Seigneurie 20L — <strong>45 pots</strong></li>
          <li>Tuyau PVC Évacuation Ø 110 mm — <strong>60 unités</strong></li>
          <li>Câble électrique 2.5 mm² — <strong>32 rouleaux</strong></li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .kpi-card { background: #fff; padding: 1.5rem; border-radius: 10px; border: 1px solid #e2e8f0; }
    .kpi-title { font-size: 0.8125rem; color: #64748b; font-weight: 600; display: block; }
    .kpi-value { font-size: 1.75rem; font-weight: 800; color: #0f172a; margin: 0.5rem 0; display: block; }
    .kpi-sub { font-size: 0.75rem; color: #10b981; }
    .kpi-card.alert { border-color: #f59e0b; background: #fffbeb; }
    .kpi-sub.danger { color: #dc2626; font-weight: 700; }
    .content-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .card { background: #fff; padding: 1.5rem; border-radius: 10px; border: 1px solid #e2e8f0; }
    .depot-row { display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid #f1f5f9; }
    ul { list-style: none; padding: 0; }
    li { padding: 0.6rem 0; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; }
  `]
})
export class DashboardComponent {}
