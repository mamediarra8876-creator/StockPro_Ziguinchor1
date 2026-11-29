import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-alerte-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Centre des Alertes Automatisées</h2>
      <button class="btn-check">🔄 Déclencher Contrôle Manuel</button>
    </div>

    <div class="alerts-container">
      <div class="alert-banner critique">
        <div class="alert-icon">🚨</div>
        <div class="alert-content">
          <h4>Stock Minimum Atteint — Seuil Critique</h4>
          <p><strong>Peinture Blanche Seigneurie 20L :</strong> 6 pots restants au Magasin Escale (Seuil minimal configuré : 10 pots). Risque imminent de rupture au comptoir.</p>
          <span class="alert-meta">Détecté automatiquement le 19/11/2026 à 10:14 • Notification E-mail transmise</span>
        </div>
        <button class="btn-action">Commander Fournisseur</button>
      </div>

      <div class="alert-banner warning">
        <div class="alert-icon">⚠️</div>
        <div class="alert-content">
          <h4>Avertissement de Péremption (J-30)</h4>
          <p><strong>Colle PVC Pression 500g :</strong> Date limite fixée au 15/12/2026 (reste 26 jours). Prioriser le déstockage en rayon.</p>
          <span class="alert-meta">Règle J-30 active • Notification Gestionnaire</span>
        </div>
        <button class="btn-action">Créer Promotion</button>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .btn-check { background: #0f172a; color: #fff; border: none; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; }
    .alert-banner { display: flex; align-items: center; background: #fff; padding: 1.25rem; border-radius: 8px; margin-bottom: 1rem; border-left: 6px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .alert-banner.critique { border-left-color: #dc2626; background: #fef2f2; }
    .alert-banner.warning { border-left-color: #f59e0b; background: #fffbeb; }
    .alert-icon { font-size: 2rem; margin-right: 1.25rem; }
    .alert-content { flex: 1; }
    .alert-content h4 { margin: 0 0 0.25rem 0; color: #0f172a; font-size: 1rem; }
    .alert-content p { margin: 0 0 0.35rem 0; font-size: 0.875rem; color: #334155; }
    .alert-meta { font-size: 0.75rem; color: #64748b; }
    .btn-action { background: #fff; border: 1px solid #cbd5e1; padding: 0.5rem 0.85rem; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.8125rem; }
  `]
})
export class AlerteListComponent {}
