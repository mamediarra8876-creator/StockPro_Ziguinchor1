const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';
const TEMP_HTML = path.join(__dirname, 'temp_diagram.html');

const diagrams = [
  {
    name: 'diagram_01_scrum_kanban.png',
    title: 'Démarche Agile Scrum & Suivi Kanban en 4 Sprints',
    width: 1300,
    height: 400,
    code: `
flowchart LR
    S1["Sprint 1 (Semaines 1-2)<br/><b>Cadrage & Modélisation UML</b>"] --> S2["Sprint 2 (Semaines 3-4)<br/><b>Noyau Stock, Dépôts & RBAC 4 Rôles</b>"]
    S2 --> S3["Sprint 3 (Semaines 5-6)<br/><b>Caisse Vendeur, Wave/OM & Alertes</b>"]
    S3 --> S4["Sprint 4 (Semaines 7-8)<br/><b>Dashboards Personnalisés & Recette</b>"]
    classDef sprint fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0369a1;
    class S1,S2,S3,S4 sprint;
`,
  },
  {
    name: 'diagram_02_cas_utilisation_4_roles.png',
    title: 'Diagramme Global des Cas d Utilisation pour les 4 Rôles',
    width: 1400,
    height: 850,
    code: `
flowchart TD
    subgraph Acteurs ["Acteurs du Système StockPro"]
        Admin["👑 Administrateur"]
        Gest["📋 Gestionnaire de Stock"]
        Vend["🛒 Vendeur Commercial"]
        Client["👤 Client / Utilisateur"]
    end

    subgraph StockPro ["Cas d'Utilisation Métier"]
        UC1["S'authentifier (JWT)"]
        UC2["Valider & Gérer Comptes Utilisateurs"]
        UC3["Gérer Catalogue (Ajout/Modif Matériaux)"]
        UC4["Consulter Catalogue & Disponibilités"]
        UC5["Enregistrer Vente Caisse (Déduction Automatique)"]
        UC6["Commander Matériaux en Ligne"]
        UC7["Régler par Wave Sénégal ou Orange Money"]
        UC8["Gérer Réceptions & Mouvements Multi-Dépôts"]
        UC9["Configurer & Surveiller Alertes de Stock"]
        UC10["Consulter Rapports Financiers & Statistiques"]
    end

    Admin --> UC1 & UC2 & UC3 & UC8 & UC5 & UC9 & UC10
    Gest --> UC1 & UC3 & UC8 & UC9
    Vend --> UC1 & UC4 & UC5
    Client --> UC1 & UC4 & UC6

    UC5 -.->|inclut| UC7
    UC6 -.->|inclut| UC7
`,
  },
  {
    name: 'diagram_03_sequence_vente_caisse.png',
    title: 'Diagramme de Séquence : Vente Caisse avec Déduction Automatique du Stock',
    width: 1400,
    height: 900,
    code: `
sequenceDiagram
    autonumber
    actor V as 🛒 Vendeur Commercial
    participant UI as Interface Caisse (React)
    participant API as Contrôleur Vente Express
    participant DB as Base de Données (Prisma ACID)

    V->>UI: Sélectionne Produit, Quantité, Mode (Wave/OM/Espèces)
    UI->>API: POST /api/mouvements/vente {produitId, quantite, modePaiement, clientNom}
    activate API
    API->>DB: Vérifier stock disponible dans le dépôt sélectionné
    DB-->>API: Stock Actuel disponible (ex: 50 unités)
    alt Stock Insuffisant (< Quantité demandée)
        API-->>UI: Erreur 400 ("Stock insuffisant dans le dépôt")
        UI-->>V: Notification Toast Rouge : Vente refusée (Rupture)
    else Stock Suffisant (>= Quantité demandée)
        Note over API,DB: Démarrage Transaction ACID
        API->>DB: UPDATE StockDepot SET quantite = quantite - :quantite
        API->>DB: INSERT INTO Mouvement (type: 'SORTIE', motif: 'Vente Caisse')
        DB-->>API: Transaction validée (Commit)
        Note over API,DB: Stock physique diminué & écriture comptable persistée
        API-->>UI: Statut 201 Created + Données Reçu (REC-YYYYMMDD-XXXX)
        deactivate API
        UI-->>V: Notification Toast Verte : Vente Enregistrée
        UI->>V: Affichage Modal Reçu / Facture avec bouton d'impression
    end
`,
  },
  {
    name: 'diagram_04_sequence_inscription_validation.png',
    title: 'Diagramme de Séquence : Inscription Publique et Approbation par l Administrateur',
    width: 1400,
    height: 850,
    code: `
sequenceDiagram
    autonumber
    actor User as 👤 Nouvel Utilisateur / Client
    participant LoginUI as Page Login & Inscription
    participant AuthAPI as Contrôleur Auth (/api/auth/register)
    actor Admin as 👑 Administrateur
    participant UsersUI as Interface Gestion Utilisateurs
    participant DB as Base de Données (Prisma)

    User->>LoginUI: Remplit Formulaire Inscription (Nom, Email, Téléphone, Mot de passe)
    LoginUI->>AuthAPI: POST /api/auth/register {nom, email, motDePasse, role: 'USER'}
    AuthAPI->>DB: INSERT INTO User (nom, email, motDePasseHash, role: 'USER', actif: false)
    DB-->>AuthAPI: Compte inactif créé (actif = false)
    AuthAPI-->>LoginUI: HTTP 201 Created ("Demande envoyée. En attente de validation.")
    LoginUI-->>User: Message : Compte soumis à validation de l'Administrateur

    Note over User,Admin: Tentative de connexion bloquée (HTTP 403 : Compte non validé)

    Admin->>UsersUI: Se connecte au Tableau de Bord Administrateur
    UsersUI->>DB: SELECT * FROM User WHERE actif = false
    DB-->>UsersUI: Affiche bannière : "1 inscription en attente"
    Admin->>UsersUI: Clique sur "Valider le Compte"
    UsersUI->>DB: UPDATE User SET actif = true WHERE id = :id
    DB-->>UsersUI: Compte activé avec succès
    Note over User: L'utilisateur peut désormais se connecter et commander
`,
  },
  {
    name: 'diagram_05_sequence_transfert_depots.png',
    title: 'Diagramme de Séquence : Transfert Inter-Dépôts Sécurisé',
    width: 1400,
    height: 850,
    code: `
sequenceDiagram
    autonumber
    actor G as 📋 Gestionnaire de Stock
    participant UI as Interface Dépôts (/stock)
    participant API as Contrôleur Mouvements (/api/mouvements/transfert)
    participant DB as Base de Données Relationnelle

    G->>UI: Sélectionne Produit, Dépôt Source (Boutout), Dépôt Cible (Escale), Quantité
    UI->>API: POST /api/mouvements/transfert {produitId, sourceDepotId, destinationDepotId, quantite}
    activate API
    API->>DB: Vérifier solde dans sourceDepotId
    DB-->>API: Quantité source disponible
    alt Solde Source < Quantité à transférer
        API-->>UI: HTTP 400 Bad Request ("Solde insuffisant dans le dépôt source")
        UI-->>G: Alerte visuelle : Transfert impossible
    else Solde Source >= Quantité à transférer
        Note over API,DB: Démarrage Transaction d'Équilibrage
        API->>DB: UPDATE StockDepot SET quantite = quantite - :qte WHERE depotId = sourceDepotId
        API->>DB: UPDATE/UPSERT StockDepot SET quantite = quantite + :qte WHERE depotId = destinationDepotId
        API->>DB: INSERT INTO Mouvement (type: 'TRANSFERT', source -> sortie)
        API->>DB: INSERT INTO Mouvement (type: 'TRANSFERT', destination -> entrée)
        DB-->>API: Validation ACID (Commit)
        API-->>UI: HTTP 201 Created (Transfert validé)
        deactivate API
        UI-->>G: Notification verte : Marchandises transférées avec succès
    end
`,
  },
  {
    name: 'diagram_06_etats_bon_commande.png',
    title: 'Diagramme d États-Transitions : Cycle de Vie d un Bon de Commande',
    width: 1200,
    height: 600,
    code: `
stateDiagram-v2
    [*] --> BROUILLON : Saisie initiale du bon par Gestionnaire/Admin
    BROUILLON --> VALIDE : Approbation de la commande fournisseur
    BROUILLON --> ANNULE : Annulation de la commande
    VALIDE --> RECU : Livraison physique au dépôt (Incrémentation automatique du Stock)
    VALIDE --> ANNULE : Rupture fournisseur / Non-conformité
    RECU --> SOLDE : Règlement validé par Wave Sénégal ou Orange Money
    SOLDE --> [*] : Clôture comptable & traçabilité
    ANNULE --> [*]
`,
  },
  {
    name: 'diagram_07_classes_uml.png',
    title: 'Diagramme de Classes UML Conceptuel et Relationnel',
    width: 1400,
    height: 950,
    code: `
classDiagram
    direction TB
    class Utilisateur {
        +String id
        +String nom
        +String email
        +String motDePasse
        +Role role
        +Boolean actif
        +DateTime createdAt
    }
    class Produit {
        +String id
        +String nom
        +String description
        +String codeBarres
        +Float prixAchat
        +Float prixVente
        +Int stockMin
    }
    class Depot {
        +String id
        +String nom
        +String adresse
    }
    class StockDepot {
        +String id
        +String produitId
        +String depotId
        +Int quantite
    }
    class Mouvement {
        +String id
        +String produitId
        +String depotId
        +TypeMouvement type
        +Int quantite
        +String motif
        +String referenceDoc
        +DateTime createdAt
    }
    class Fournisseur {
        +String id
        +String nom
        +String telephone
        +String adresse
    }
    class BonCommande {
        +String id
        +String reference
        +String fournisseurId
        +StatutCommande statut
        +Float montantTotal
    }
    class LigneCommande {
        +String id
        +String produitId
        +Int quantite
        +Float prixUnitaire
    }

    Utilisateur "1" --> "*" Mouvement : effectue
    Produit "1" --> "*" StockDepot : stocké dans
    Depot "1" --> "*" StockDepot : contient
    Produit "1" --> "*" Mouvement : concerne
    Fournisseur "1" --> "*" BonCommande : reçoit
    BonCommande "1" --> "1..*" LigneCommande : détaille
    Produit "1" --> "*" LigneCommande : commandé via
`,
  },
  {
    name: 'diagram_08_architecture_3_tiers.png',
    title: 'Diagramme d Architecture Logicielle 3-Tiers',
    width: 1400,
    height: 900,
    code: `
flowchart TD
    subgraph Tier1 ["Tier 1 : Couche Présentation (React 18 + Vite)"]
        UI_Dashboards["4 Tableaux de Bord Dédiés (Admin, Gest, Vendeur, Client)"]
        UI_POS["Composant Caisse & Tickets Imprimables"]
        UI_Query["Gestionnaire de Cache & Requêtes (TanStack Query)"]
    end

    subgraph Tier2 ["Tier 2 : Couche Métier / API REST (Node.js & Express)"]
        API_Gate["Middlewares Sécurité (JWT Verify, RBAC 4 Rôles)"]
        API_SalesEngine["Moteur de Vente (Déduction Automatique Stock)"]
        API_StockService["Service Multi-Dépôts & Transferts ACID"]
        API_Alerts["Service de Détection des Seuils & Alertes SMS/Email"]
    end

    subgraph Tier3 ["Tier 3 : Couche Données & Services Tiers"]
        PrismaORM["Prisma Client ORM Typé"]
        Database[(Base Relationnelle SQLite / PostgreSQL)]
        PayGateways["APIs Wave Sénégal & Orange Money"]
    end

    Tier1 <--> |Requêtes HTTPS / Bearer JWT| Tier2
    Tier2 <--> PrismaORM
    PrismaORM <--> Database
    Tier2 --> PayGateways
`,
  },
  {
    name: 'diagram_09_deploiement.png',
    title: 'Diagramme de Déploiement Physique et Réseau',
    width: 1400,
    height: 850,
    code: `
flowchart TD
    subgraph ClientZone ["Terminaux Utilisateurs (Ziguinchor)"]
        PCAdmin["Poste Direction (Chrome / Edge)"]
        PCCaisse["Poste Vendeur Comptoir (Écran Tactile / Douchette)"]
        MobileClient["Smartphone Client 4G (Navigateur Mobile)"]
    end

    subgraph ServerZone ["Serveur Applicatif StockPro"]
        direction TB
        FrontendServer["Serveur Web Frontend (Port 5173)"]
        BackendAPI["Serveur d'API REST Express (Port 3001)"]
        DatabaseEngine[(Base de Données dev.db - SQLite)]
    end

    subgraph CloudZone ["Partenaires Financiers & Télécoms"]
        WaveServer["Serveurs Wave Mobile Money"]
        OMServer["Serveurs Sonatel Orange Money"]
        SMSServer["Passerelle SMS Nationale"]
    end

    ClientZone <--> |HTTP / REST JSON| ServerZone
    BackendAPI <--> DatabaseEngine
    BackendAPI --> CloudZone
`,
  },
];

for (const d of diagrams) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <style>
    body {
      background: #ffffff;
      margin: 25px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      display: inline-block;
    }
    h2 {
      color: #0f172a;
      font-size: 20px;
      margin-bottom: 20px;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 8px;
    }
  </style>
</head>
<body>
  <h2>${d.title}</h2>
  <div class="mermaid">
    ${d.code.trim()}
  </div>
  <script>
    mermaid.initialize({
      startOnLoad: true,
      theme: 'default',
      flowchart: { curve: 'basis' }
    });
  </script>
</body>
</html>
  `;

  fs.writeFileSync(TEMP_HTML, html);
  const outPath = path.join(CAPTURES_DIR, d.name);
  if (fs.existsSync(outPath)) fs.unlinkSync(outPath);

  const fileUrl = 'file:///' + TEMP_HTML.replace(/\\/g, '/');
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=${d.width},${d.height} --virtual-time-budget=4500 --screenshot="${outPath}" "${fileUrl}"`;
  execSync(cmd, { stdio: 'pipe' });
  const stat = fs.statSync(outPath);
  console.log(`Rendered diagram ${d.name} (${stat.size} bytes)`);
}

if (fs.existsSync(TEMP_HTML)) fs.unlinkSync(TEMP_HTML);
console.log('All 9 diagrams rendered successfully to PNG!');
