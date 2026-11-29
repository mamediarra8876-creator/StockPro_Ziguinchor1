const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';
const TEMP_HTML = path.join(__dirname, 'temp_diagram_large.html');

const diagrams = [
  {
    name: 'diagram_01_scrum_kanban.png',
    title: 'Démarche Agile Scrum & Suivi Kanban en 4 Sprints',
    width: 1100,
    height: 340,
    zoom: 1.15,
    code: `
flowchart LR
    S1["Sprint 1 (Semaines 1-2)<br/><b>Cadrage & Modélisation UML</b>"] --> S2["Sprint 2 (Semaines 3-4)<br/><b>Noyau Stock, Dépôts & RBAC 4 Rôles</b>"]
    S2 --> S3["Sprint 3 (Semaines 5-6)<br/><b>Caisse Vendeur, Wave/OM & Alertes</b>"]
    S3 --> S4["Sprint 4 (Semaines 7-8)<br/><b>Dashboards Dédiés & Recette</b>"]
    classDef sprint fill:#e0f2fe,stroke:#0284c7,stroke-width:3px,color:#0369a1,font-size:18px;
    class S1,S2,S3,S4 sprint;
`,
  },
  {
    name: 'diagram_02_cas_utilisation_4_roles.png',
    title: 'Diagramme Global des Cas d Utilisation pour les 4 Rôles Distincts',
    width: 1100,
    height: 820,
    zoom: 1.1,
    code: `
flowchart TD
    subgraph Acteurs ["Acteurs du Système StockPro"]
        Admin["👑 Administrateur"]
        Gest["📋 Gestionnaire de Stock"]
        Vend["🛒 Vendeur Commercial"]
        Client["👤 Client / Utilisateur"]
    end

    subgraph StockPro ["Cas d'Utilisation Métier Clés"]
        UC1["S'authentifier (JWT & RBAC)"]
        UC2["Valider & Gérer Comptes Utilisateurs"]
        UC3["Gérer Catalogue (Ajout/Modif Matériaux)"]
        UC4["Consulter Catalogue & Disponibilités en direct"]
        UC5["Enregistrer Vente Caisse (Déduction Automatique Stock)"]
        UC6["Commander Matériaux en Ligne (Chantiers)"]
        UC7["Régler par Wave Sénégal ou Orange Money"]
        UC8["Gérer Réceptions & Mouvements Multi-Dépôts"]
        UC9["Configurer & Surveiller Alertes de Stock Bas"]
        UC10["Consulter Rapports Financiers & Statistiques"]
    end

    Admin --> UC1 & UC2 & UC3 & UC8 & UC5 & UC9 & UC10
    Gest --> UC1 & UC3 & UC8 & UC9
    Vend --> UC1 & UC4 & UC5
    Client --> UC1 & UC4 & UC6

    UC5 -.->|<<inclut>>| UC7
    UC6 -.->|<<inclut>>| UC7

    classDef act fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#92400e,font-size:17px;
    classDef usecase fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0369a1,font-size:16px;
    class Admin,Gest,Vend,Client act;
    class UC1,UC2,UC3,UC4,UC5,UC6,UC7,UC8,UC9,UC10 usecase;
`,
  },
  {
    name: 'diagram_03_sequence_vente_caisse.png',
    title: 'Diagramme de Séquence : Vente Caisse avec Déduction Automatique du Stock',
    width: 1150,
    height: 840,
    zoom: 1.05,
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
    DB-->>API: Stock Actuel disponible (ex: 50 sacs)
    alt Stock Insuffisant (< Quantité demandée)
        API-->>UI: Erreur 400 ("Stock insuffisant dans le dépôt")
        UI-->>V: Notification Toast Rouge : Vente refusée (Rupture)
    else Stock Suffisant (>= Quantité demandée)
        Note over API,DB: Démarrage Transaction ACID Prisma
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
    width: 1150,
    height: 780,
    zoom: 1.05,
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
    AuthAPI-->>LoginUI: 201 Created ("Compte créé. En attente de validation administrative")
    LoginUI-->>User: Message informatif : "Votre compte doit être approuvé par un administrateur"

    Note over Admin,UsersUI: Session ultérieure : Connexion Admin
    Admin->>UsersUI: Accède au menu "Gestion des Utilisateurs"
    UsersUI->>DB: Requête utilisateurs en attente (actif = false)
    DB-->>UsersUI: Liste des comptes à valider
    Admin->>UsersUI: Clique sur "Valider / Activer le compte"
    UsersUI->>AuthAPI: PATCH /api/utilisateurs/:id/statut {actif: true}
    AuthAPI->>DB: UPDATE User SET actif = true WHERE id = :id
    DB-->>AuthAPI: Succès
    AuthAPI-->>UsersUI: Compte activé avec succès
    UsersUI-->>Admin: Notification verte de confirmation
`,
  },
  {
    name: 'diagram_05_sequence_transfert_depots.png',
    title: 'Diagramme de Séquence : Transfert Inter-Dépôts Sécurisé',
    width: 1150,
    height: 780,
    zoom: 1.05,
    code: `
sequenceDiagram
    autonumber
    actor G as 📋 Gestionnaire de Stock
    participant UI as Formulaire Transfert Inter-Dépôts
    participant API as Contrôleur Mouvements Express
    participant DB as Base de Données (Prisma ACID)

    G->>UI: Sélectionne Dépôt Source (Boutout), Dépôt Cible (Escale), Produit, Quantité (ex: 20 sacs)
    UI->>API: POST /api/mouvements/transfert {depotSourceId, depotCibleId, produitId, quantite: 20}
    activate API
    API->>DB: Contrôler stock du dépôt source (Boutout)
    DB-->>API: Quantité disponible = 150
    Note over API,DB: Démarrage Transaction ACID Sécurisée
    API->>DB: UPDATE StockDepot SET quantite = quantite - 20 (Source)
    API->>DB: UPDATE StockDepot SET quantite = quantite + 20 (Destination)
    API->>DB: INSERT INTO Mouvement (type: 'TRANSFERT', motif: 'Rééquilibrage Boutout -> Escale')
    DB-->>API: Commit Transaction confirmé
    API-->>UI: 200 OK (Transfert exécuté avec succès)
    deactivate API
    UI-->>G: Notification de succès + Mise à jour en direct des jauges de stock
`,
  },
  {
    name: 'diagram_06_etats_bon_commande.png',
    title: 'Diagramme d États-Transitions du Bon de Commande Fournisseur',
    width: 1100,
    height: 520,
    zoom: 1.1,
    code: `
stateDiagram-v2
    [*] --> BROUILLON : Création bon de commande par Gestionnaire
    BROUILLON --> VALIDE : Soumission au fournisseur approuvée
    BROUILLON --> ANNULE : Annulation de la commande
    VALIDE --> PARTIELLEMENT_RECU : Réception première livraison partielle
    VALIDE --> RECU : Réception totale de la marchandise
    PARTIELLEMENT_RECU --> RECU : Réception du reliquat complet
    RECU --> SOLDE : Règlement complet (Wave / OM / Virement)
    SOLDE --> [*] : Archivage comptable & clôture
    ANNULE --> [*] : Archivage bon annulé
`,
  },
  {
    name: 'diagram_07_classes_uml.png',
    title: 'Diagramme de Classes UML Conceptuel et Relationnel',
    width: 1150,
    height: 920,
    zoom: 1.02,
    code: `
classDiagram
    class Utilisateur {
        +String id
        +String nom
        +String email
        +String motDePasseHash
        +Role role
        +Boolean actif
        +DateTime createdAt
    }
    class Produit {
        +String id
        +String nom
        +String reference
        +Float prixAchat
        +Float prixVente
        +Int seuilAlerte
        +String codeBarres
        +String familleId
    }
    class Famille {
        +String id
        +String code
        +String nom
    }
    class Depot {
        +String id
        +String code
        +String nom
        +String localisation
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
    width: 1150,
    height: 840,
    zoom: 1.05,
    code: `
flowchart TD
    subgraph Tier1 ["Tier 1 : Couche Présentation (React 18 + Vite + Tailwind)"]
        UI_Dashboards["4 Tableaux de Bord Dédiés (Admin, Gest, Vendeur, Client)"]
        UI_POS["Composant Caisse & Tickets Imprimables"]
        UI_Query["Gestionnaire de Cache & Requêtes (TanStack Query v5)"]
    end

    subgraph Tier2 ["Tier 2 : Couche Métier / API REST (Node.js & Express & TypeScript)"]
        API_Gate["Middlewares Sécurité (JWT Verify, RBAC 4 Rôles)"]
        API_SalesEngine["Moteur de Vente (Déduction Automatique Stock)"]
        API_StockService["Service Multi-Dépôts & Transferts ACID"]
        API_Alerts["Service de Détection des Seuils & Alertes SMS/Email"]
    end

    subgraph Tier3 ["Tier 3 : Couche Données & Services Tiers"]
        PrismaORM["Prisma Client ORM Typé"]
        Database[(Base Relationnelle SQLite / PostgreSQL)]
        PayGateways["Passerelles Wave Sénégal & Sonatel Orange Money"]
    end

    Tier1 <--> |Requêtes HTTPS / Bearer JWT| Tier2
    Tier2 <--> PrismaORM
    PrismaORM <--> Database
    Tier2 --> PayGateways

    classDef t1 fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0369a1,font-size:16px;
    classDef t2 fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#92400e,font-size:16px;
    classDef t3 fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#065f46,font-size:16px;
    class UI_Dashboards,UI_POS,UI_Query t1;
    class API_Gate,API_SalesEngine,API_StockService,API_Alerts t2;
    class PrismaORM,Database,PayGateways t3;
`,
  },
  {
    name: 'diagram_09_deploiement.png',
    title: 'Diagramme de Déploiement Physique et Réseau',
    width: 1150,
    height: 820,
    zoom: 1.05,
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
        DatabaseEngine[(Base de Données dev.db - SQLite / Prisma)]
    end

    subgraph CloudZone ["Partenaires Financiers & Télécoms"]
        WaveServer["Serveurs Wave Mobile Money"]
        OMServer["Serveurs Sonatel Orange Money"]
        SMSServer["Passerelle SMS Nationale"]
    end

    ClientZone <--> |HTTP / REST JSON| ServerZone
    BackendAPI <--> DatabaseEngine
    BackendAPI --> CloudZone

    classDef cz fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0369a1,font-size:16px;
    classDef sz fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#92400e,font-size:16px;
    classDef clz fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#065f46,font-size:16px;
    class PCAdmin,PCCaisse,MobileClient cz;
    class FrontendServer,BackendAPI,DatabaseEngine sz;
    class WaveServer,OMServer,SMSServer clz;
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
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 14px 18px 20px 18px;
      background: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      width: 100%;
    }
    h2 {
      color: #0f172a;
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 16px 0;
      padding-bottom: 8px;
      border-bottom: 3px solid #0284c7;
    }
    .mermaid {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      transform: scale(${d.zoom || 1});
      transform-origin: top center;
    }
    .mermaid svg {
      width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
    }
    .node text, .label text, .actor text, text.actor > tspan {
      font-size: 19px !important;
      font-weight: 600 !important;
    }
    .messageText, .noteText {
      font-size: 18px !important;
      font-weight: 600 !important;
    }
    .edgeLabel {
      font-size: 16px !important;
      font-weight: 600 !important;
      background: #ffffff !important;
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
      themeVariables: {
        fontSize: '19px',
        fontFamily: 'Segoe UI, Helvetica, Arial, sans-serif',
        nodeTextColor: '#0f172a',
        edgeLabelBackground: '#ffffff',
      },
      flowchart: {
        useMaxWidth: false,
        htmlLabels: true,
        nodeSpacing: 45,
        rankSpacing: 48,
        curve: 'basis'
      },
      sequence: {
        useMaxWidth: false,
        actorFontSize: '20px',
        messageFontSize: '18px',
        noteFontSize: '18px',
      }
    });
  </script>
</body>
</html>
  `;

  fs.writeFileSync(TEMP_HTML, html, 'utf8');
  const outPath = path.join(CAPTURES_DIR, d.name);
  if (fs.existsSync(outPath)) fs.unlinkSync(outPath);

  const fileUrl = 'file:///' + TEMP_HTML.replace(/\\/g, '/');
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --window-size=${d.width},${d.height} --virtual-time-budget=4500 --screenshot="${outPath}" "${fileUrl}"`;
  execSync(cmd, { stdio: 'pipe' });
  const stat = fs.statSync(outPath);
  console.log(`Rendered large diagram ${d.name} (${stat.size} bytes)`);
}

if (fs.existsSync(TEMP_HTML)) fs.unlinkSync(TEMP_HTML);
console.log('All 9 diagrams re-rendered successfully in LARGE format!');
