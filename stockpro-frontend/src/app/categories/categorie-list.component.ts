import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-categorie-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h2>Catégories de Quincaillerie</h2>
      <button class="btn-primary">+ Nouvelle Catégorie</button>
    </div>

    <div class="categories-grid">
      <div class="cat-card">
        <h3>Matériaux de Construction</h3>
        <p>Ciment, fer à béton, gravier, briques et liants hydrauliques pour le gros œuvre</p>
      </div>
      <div class="cat-card">
        <h3>Plomberie & Sanitaire</h3>
        <p>Tuyaux PVC pression et assainissement, raccords laiton, robinets et vannes d'arrêt</p>
      </div>
      <div class="cat-card">
        <h3>Électricité & Câblage</h3>
        <p>Câbles cuivre TH 1.5 et 2.5 mm², gaines ICTA, disjoncteurs différentiels</p>
      </div>
      <div class="cat-card">
        <h3>Peinture & Étanchéité</h3>
        <p>Peintures mates intérieures, peintures façade anti-moisissure, résines et solvants</p>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .btn-primary { background: #2563eb; color: #fff; padding: 0.6rem 1.2rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .categories-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; }
    .cat-card { background: #fff; padding: 1.5rem; border-radius: 10px; border: 1px solid #e2e8f0; }
    .cat-card h3 { margin-top: 0; color: #0f172a; font-size: 1.125rem; }
    .cat-card p { font-size: 0.875rem; color: #64748b; margin-bottom: 0; }
  `]
})
export class CategorieListComponent {}
