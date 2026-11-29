import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'auth/login', loadComponent: () => import('./auth/login.component').then(m => m.LoginComponent) },
  { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'produits', loadComponent: () => import('./produits/produit-list.component').then(m => m.ProduitListComponent) },
  { path: 'categories', loadComponent: () => import('./categories/categorie-list.component').then(m => m.CategorieListComponent) },
  { path: 'fournisseurs', loadComponent: () => import('./fournisseurs/fournisseur-list.component').then(m => m.FournisseurListComponent) },
  { path: 'commandes', loadComponent: () => import('./commandes/commande-list.component').then(m => m.CommandeListComponent) },
  { path: 'stocks', loadComponent: () => import('./stocks/stock-list.component').then(m => m.StockListComponent) },
  { path: 'mouvements', loadComponent: () => import('./mouvements/mouvement-list.component').then(m => m.MouvementListComponent) },
  { path: 'depots', loadComponent: () => import('./depots/depot-list.component').then(m => m.DepotListComponent) },
  { path: 'alertes', loadComponent: () => import('./alertes/alerte-list.component').then(m => m.AlerteListComponent) },
  { path: 'rapports', loadComponent: () => import('./rapports/rapport.component').then(m => m.RapportComponent) },
  { path: 'utilisateurs', loadComponent: () => import('./utilisateurs/utilisateur-list.component').then(m => m.UtilisateurListComponent) }
];
