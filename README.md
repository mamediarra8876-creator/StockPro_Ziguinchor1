# StockPro Ziguinchor — Plateforme Web Multi-Dépôts de Gestion de Quincaillerie

**Projet Opérationnel — Licence en Ingénierie Informatique (2025-2026)**  
**Université Assane Seck de Ziguinchor (UASZ) — UFR ST / Département Informatique**

- **Présenté et soutenu par :**
  - `202300449` — **Mame Diarra NDIAYE**
  - `202101544` — **Mame Faty DIOP**
- **Encadrant / Maître de stage :** **M. NIANG**

### Déploiement en Production (Vercel + Vercel Blob)
- **Application Web (Connexion / Inscription)** : [https://stockpro-ziguinchor.vercel.app](https://stockpro-ziguinchor.vercel.app)
- **Catalogue Produits Public (accès libre sans connexion)** : [https://stockpro-ziguinchor.vercel.app/catalogue](https://stockpro-ziguinchor.vercel.app/catalogue)
- **Documentation API interactive (Swagger OpenAPI 3.0)** : [https://stockpro-ziguinchor.vercel.app/api-docs](https://stockpro-ziguinchor.vercel.app/api-docs)
- **État de l'API (Healthcheck)** : [https://stockpro-ziguinchor.vercel.app/health](https://stockpro-ziguinchor.vercel.app/health)

### Comptes de test prêts à l'emploi (Évaluation des 6 rôles RBAC)

| Rôle métier | Email | Mot de passe | Périmètre fonctionnel |
| :--- | :--- | :--- | :--- |
| **Administrateur** | `admin@stockpro.sn` | `Admin123!` | Supervision globale, validation des comptes, paramètres & rapports |
| **Gestionnaire de Stock** | `gestionnaire@stockpro.sn` | `Gestionnaire123!` | Multi-dépôts, mouvements, transferts `TRF-`, alertes |
| **Vendeur Comptoir** | `vendeur@stockpro.sn` | `Vendeur123!` | Caisse comptoir ACID (`REC-`), ajout produit, avis clients |
| **Gestionnaire Commandes** | `commandes@stockpro.sn` | `Commandes123!` | Bons de commande fournisseurs PDF, Wave/OM |
| **Fournisseur Partenaire** | `fournisseur@sococim.sn` | `Fournisseur123!` | Portail B2B dédié, suivi de ses articles & ruptures |
| **Client BTP** | `client@gmail.com` | `Client123!` | Boutique express, historique d'achats, avis & litiges |

*(Toute nouvelle inscription publique est créée avec `actif = false` et peut être validée en un clic depuis l'espace Administrateur -> Utilisateurs.)*

---

## 1. Stack Technique Réellement Développée

- **Frontend (SPA)** : React 18, TypeScript 5, Vite 5, TanStack React Query v5, Recharts, Lucide React
- **Backend (API REST)** : Node.js 22+, Express.js 4.18, TypeScript 5, Zod, Helmet, CORS
- **Persistance & Transactions ACID** : Prisma ORM (`prisma.$transaction`), SQLite 3 embarqué synchronisé sur Vercel Blob privé (portable vers PostgreSQL)
- **Sécurité** : Authentification JWT + Refresh Token, hachage Bcrypt (coût 10), contrôle d’accès RBAC strict à **6 rôles métiers**
- **Documents & API Docs** : PDFKit (Bons PDF), ExcelJS (Exports `.xlsx`), QRCode, Swagger OpenAPI 3.0 (`/api-docs`)
- **Assurance Qualité** : **39 tests automatisés** (7 suites unitaires, sécurité JWT/RBAC et concurrence sur base réelle sous **Vitest v1.6** & **Supertest**, `100 % passés`)

---

## 2. Structure Propre du Dossier `stockpro`

```text
stockpro/
├── frontend/                     # Application React 18 + TypeScript (6 interfaces dédiées par rôle)
│   ├── src/
│   │   ├── components/           # Sidebar dynamique par rôle, Navbar, WaveModal, QRCodeModal...
│   │   ├── hooks/                # useAuth.tsx (session JWT & droits RBAC), useAlerts.ts
│   │   ├── pages/                # Dashboard (6 vues), Produits (+ ajout Vendeur), Alertes, Ventes, Stock, Transferts...
│   │   └── services/             # Client HTTP Axios + intercepteurs JWT (api.ts)
│   └── package.json
├── backend/                      # Serveur API REST Node.js + Express + TypeScript
│   ├── prisma/
│   │   ├── schema.prisma         # Modèle relationnel 12 tables normalisées
│   │   ├── seed.ts               # Jeu d’amorçage réaliste Ziguinchor (3 dépôts, 21 produits, 6 rôles)
│   │   └── dev.db                # Base SQLite prête à l’emploi pour la soutenance
│   ├── src/
│   │   ├── middlewares/          # authenticateJWT, requireRole, errorHandler, upload
│   │   ├── routes/               # auth, produits, mouvements (ACID), alertes, commandes, rapports, avis, litiges...
│   │   └── services/             # alerteService (Cron), waveService (Sandbox), emailService, smsService
│   ├── tests/                    # Suite réelle de 26 tests automatisés (Vitest & Supertest)
│   │   ├── unit/                 # alerteService.test.ts (3), waveService.test.ts (6)
│   │   └── integration/          # auth.test.ts (6), produits.test.ts (6), mouvements.test.ts (5)
│   ├── openapi.yaml              # Contrat formel OpenAPI 3.0 (Swagger UI sur /api-docs)
│   └── package.json
├── docs/                         # Rapport officiel UASZ (.docx & .pdf), 14 diagrammes UML & 27 captures HD
├── Dockerfile & render.yaml      # Fichiers de déploiement Cloud unifié
├── LANCER_APPLICATION.bat        # Démarrage en 1 double-clic (Backend + Frontend + Navigateur)
└── EXECUTER_LES_26_TESTS.bat     # Exécution en direct des 26 tests Vitest devant le jury
```

---

## 3. Lancement Rapide pour la Soutenance

### Option A — En 1 double-clic sous Windows (Recommandé)
- Double-cliquez sur **`LANCER_APPLICATION.bat`** : lance l’API (`http://localhost:3001`), l’interface (`http://localhost:5173`) et ouvre automatiquement le navigateur.
- Double-cliquez sur **`EXECUTER_LES_26_TESTS.bat`** : exécute devant le jury les **5 fichiers / 26 tests Vitest (`100 % passés`)**.

### Option B — En ligne de commande (Terminal VS Code)
```bash
# 1. Lancer les 26 tests automatisés
cd backend
npx vitest run --reporter=verbose

# 2. Démarrer le serveur complet unifié (API + Interface + Swagger /api-docs)
cd backend
npm start
```

---

## 4. Les 6 Espaces Métiers & Comptes de Démonstration

| Profil Métier | Email de connexion | Mot de passe | Espace dédié |
| :--- | :--- | :--- | :--- |
| **1. Administrateur** | `admin@stockpro.sn` | `Admin123!` | Direction & Supervision (15 menus, utilisateurs, paramètres) |
| **2. Gestionnaire de Stock** | `gestionnaire@stockpro.sn` | `Stock123!` | Pilotage des 3 dépôts (Escale, Boutout, Tilène), entrées, transferts |
| **3. Vendeur Comptoir** | `vendeur@stockpro.sn` | `Vendeur123!` | Caisse comptoir (Wave/OM/Espèces) **+ Ajout de nouveaux produits** |
| **4. Gestionnaire Commandes** | `commandes@stockpro.sn` | `Commandes123!` | Centrale des bons de commande fournisseurs & exports PDF |
| **5. Fournisseur Partenaire** | `fournisseur@sococim.sn` | `Fournisseur123!` | Portail B2B isolé sur les articles fournis et ruptures |
| **6. Client BTP** | `client@gmail.com` | `Client123!` | Boutique en ligne, tarifs publics et paiement mobile (Sandbox) |

- **Application Web** : `http://localhost:5173` (ou serveur unifié `http://localhost:3001`)
- **Documentation interactive Swagger OpenAPI 3.0** : `http://localhost:3001/api-docs`
