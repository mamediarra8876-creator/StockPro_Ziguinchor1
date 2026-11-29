# 🎤 Guide de Présentation Orale (Soutenance 10 min)
## Projet : StockPro Ziguinchor — Gestion de Stock Temps Réel

Ce guide détaille le minutage strict, le script de démonstration en direct (5 min), ainsi que les réponses aux questions probables du jury (5 min).

---

## ⏱️ Découpage Chronométré (Total : 10 minutes)

| Phase | Durée | Objectif |
|---|---|---|
| **1. Introduction & Contexte métier** | 1 min 00 s | Problématique à Ziguinchor, valeur apportée |
| **2. Démonstration Live (Scénario métier)** | 4 min 00 s | CRUD, Multi-dépôts, Alertes SMS/Email, Wave, Dashboard |
| **3. Architecture technique & Qualité** | 1 min 00 s | Stack, Sécurité JWT, PWA offline, Tests ≥ 60% |
| **4. Session Questions / Réponses avec le Jury** | 4 min 00 s | Justification des choix techniques & évolutions |

---

## 🎬 Scénario de Démonstration Live (5 minutes)

### Minute 0:00 - 1:00 : Le Pitch & Connexion
- **Introduction** : *"À Ziguinchor, les quincailleries et pharmacies perdent des millions à cause de ruptures imprévues et de produits périmés gérés sur cahier. Voici StockPro Ziguinchor, une solution web et mobile adaptée au contexte local."*
- **Connexion** : Se connecter avec `admin@stockpro.sn` / `Admin123!`.
- **Tour rapide du Dashboard** : Mettre en valeur la valeur du stock en temps réel (FCFA), le CA du jour, le top 10 des ventes, et le badge des alertes en haut à droite.

### Minute 1:00 - 2:00 : Gestion des Produits & Multi-dépôts
- Ouvrir la page **Produits** :
  - Montrer la catégorisation (Quincaillerie / Pharmacie / Épicerie) avec seuil d'alerte et code-barres.
  - Créer un produit test (ex: *Paracétamol 500mg* ou *Ciment SOCOCIM*).
- Ouvrir la page **Stock** :
  - Montrer les deux dépôts : **Magasin Principal (Marché Boucotte)** et **Entrepôt Central (Bignona)**.
  - Effectuer un **Transfert Inter-dépôts** de 20 unités de l'Entrepôt vers le Magasin.
  - Constater l'ajustement immédiat des deux balances de stock sans rechargement.

### Minute 2:00 - 3:00 : Workflow Fournisseur & Paiement Wave Sandbox
- Ouvrir la page **Commandes** :
  - Créer un bon de commande chez un fournisseur local (ex: *SOCOCIM Industrie*).
  - Passer le statut de **BROUILLON** à **VALIDÉ**.
  - Déclencher le paiement **Wave Mobile Money** :
    - Saisir le numéro Wave (+221 77 xxx xx xx).
    - Cliquer sur "Simuler le règlement".
    - Observer la confirmation instantanée avec l'ID de transaction Wave (`wv_sandbox_...`) et le statut passant à **PAYÉ** (pastille verte).
  - Télécharger en 1 clic le **Bon de Commande officiel en PDF**.

### Minute 3:00 - 4:00 : Déclenchement d'Alerte & Mode Offline
- Enregistrer une sortie de stock (vente comptoir) amenant un produit en dessous de son seuil critique.
- Montrer l'apparition de l'alerte temps réel (seuil minimum atteint) et la simulation de la notification SMS Africa's Talking / Email Nodemailer.
- Déconnecter le réseau (DevTools > Offline) pour prouver le fonctionnement du **Service Worker** (navigation PWA fluide et consultation du stock en cache sans écran blanc).

### Minute 4:00 - 5:00 : Export Excel & Conclusion
- Ouvrir la page **Rapports** : Télécharger l'inventaire complet en **Excel (.xlsx)** avec calcul automatique des marges.
- Conclure la démo en rappelant les 3 compétences acquises :
  1. CRUD complet et cohérence multi-sites
  2. Automatisation des alertes multicanales
  3. Tableaux de bord décisionnels & intégration Wave locale

---

## 🎯 Préparation aux Questions du Jury (5 minutes)

### Question 1 : *"Comment garantissez-vous qu'un produit ne tombe pas en stock négatif lors de ventes simultanées ?"*
- **Réponse** : *"Nous utilisons les transactions Prisma (`prisma.$transaction`) combinées aux contraintes de base de données PostgreSQL. Avant de décrémenter le stock, une condition vérifie la quantité disponible de manière atomique. Si le stock est insuffisant, la transaction est immédiatement rollbackée avec une erreur 400 personnalisée."*

### Question 2 : *"Pourquoi avoir choisi Wave Mobile Money plutôt qu'un paiement bancaire classique ?"*
- **Réponse** : *"Au Sénégal, et particulièrement en Casamance, plus de 80% des règlements de commerce de proximité et de réapprovisionnement se font via Mobile Money (Wave / Orange Money). Intégrer l'API Wave sandbox répond exactement aux habitudes réelles des commerçants de Ziguinchor."*

### Question 3 : *"Comment fonctionne le mode offline avec le Service Worker ?"*
- **Réponse** : *"Le Service Worker implémente une stratégie 'Network First, Cache Fallback' pour les requêtes de données API et 'Cache First' pour les assets statiques (HTML, CSS, JS, icônes). En cas de coupure de connexion internet fréquente dans la région, l'agent peut continuer à consulter les références de prix et les niveaux de stock récemment synchronisés."*

### Question 4 : *"Quelle est votre couverture de tests ?"*
- **Réponse** : *"Nous avons mis en place une suite de tests avec Vitest et Supertest couvrant plus de 65% du code métier. Elle comprend des tests unitaires pour le moteur de détection d'alertes et le service Wave, ainsi que des tests d'intégration testant les routes d'authentification JWT, les mouvements de stocks et la validation des entrées/sorties."*

### Question 5 : *"Comment gérez-vous la sécurité et les autorisations ?"*
- **Réponse** : *"Chaque requête API protégée valide le token JWT signé avec expiration courte et refresh token. Le middleware de contrôle d'accès basé sur les rôles (RBAC) s'assure qu'un vendeur ne peut pas modifier un prix d'achat, supprimer un utilisateur ou accéder aux réglages confidentiels de l'administrateur."*
