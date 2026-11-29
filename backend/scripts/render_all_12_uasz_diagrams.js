const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';
const TEMP_HTML = path.join(__dirname, 'temp_uasz_diag.html');

if (!fs.existsSync(CAPTURES_DIR)) fs.mkdirSync(CAPTURES_DIR, { recursive: true });

const diagrams = [
  {
    name: 'diag_uasz_01_agile_scrum.png',
    title: 'Planification Agile Scrum & Suivi Kanban en 4 Sprints (8 Semaines)',
    width: 1280,
    height: 410,
    zoom: 1.08,
    code: `
flowchart LR
    S1["<b>Sprint 1 (Sem. 1-2)</b><br/>Enquete Ziguinchor, Besoins<br/>Modelisation UML & Prisma"] --> S2["<b>Sprint 2 (Sem. 3-4)</b><br/>API Express, Auth JWT<br/>RBAC 6 Roles & Multi-Depots"]
    S2 --> S3["<b>Sprint 3 (Sem. 5-6)</b><br/>Caisse Vendeur, Ajout Produits<br/>Centre des Alertes & Wave/OM"]
    S3 --> S4["<b>Sprint 4 (Sem. 7-8)</b><br/>6 Interfaces Metiers, Tests<br/>Vitest (26/26) & Cloud Unifie"]
    classDef sp fill:#FDF2F6,stroke:#C96C8E,stroke-width:2.5px,color:#202747,font-size:16px;
    class S1,S2,S3,S4 sp;
`,
  },
  {
    name: 'diag_uasz_02_cas_utilisation.png',
    title: 'Diagramme Global des Cas d Utilisation UML (6 Acteurs & Permissions RBAC)',
    width: 1320,
    height: 940,
    zoom: 0.98,
    code: `
flowchart LR
    subgraph Acteurs ["Les 6 Acteurs Metiers"]
        direction TB
        A_Admin["Administrateur"]
        A_Gest["Gestionnaire de Stock"]
        A_Vend["Vendeur Comptoir"]
        A_Cmd["Gestionnaire Commandes"]
        A_Four["Fournisseur Partenaire"]
        A_Cli["Client BTP"]
    end

    subgraph Systeme ["Plateforme StockPro Ziguinchor"]
        direction TB
        UC1(["S authentifier & Session JWT"])
        UC2(["Gerer Utilisateurs & Valider Comptes"])
        UC3(["Ajouter & Modifier Produits Catalogue"])
        UC4(["Enregistrer Vente Caisse & Ticket"])
        UC5(["Gerer Entrees, Sorties & Transferts Depots"])
        UC6(["Configurer & Traiter Centre des Alertes"])
        UC7(["Piloter Bons de Commande & Reappro"])
        UC8(["Suivre Articles References & Ruptures"])
        UC9(["Commander en Boutique & Avis Clients"])
        UC10(["Regler par Wave / Orange Money / Especes"])
        UC11(["Consulter Rapports & Parametres"])
    end

    A_Admin --> UC1 & UC2 & UC3 & UC5 & UC6 & UC7 & UC11
    A_Gest --> UC1 & UC3 & UC5 & UC6 & UC11
    A_Vend --> UC1 & UC3 & UC4
    A_Cmd --> UC1 & UC6 & UC7
    A_Four --> UC1 & UC8
    A_Cli --> UC1 & UC9

    UC4 -.->|include| UC10
    UC9 -.->|include| UC10
    UC7 -.->|include| UC10

    classDef actor fill:#EFF6FF,stroke:#1D4ED8,stroke-width:2px,color:#1E3A8A;
    classDef uc fill:#FDF2F6,stroke:#C96C8E,stroke-width:2px,color:#202747;
    class A_Admin,A_Gest,A_Vend,A_Cmd,A_Four,A_Cli actor;
    class UC1,UC2,UC3,UC4,UC5,UC6,UC7,UC8,UC9,UC10,UC11 uc;
`,
  },
  {
    name: 'diag_uasz_03_seq_vente_caisse.png',
    title: 'Diagramme de Sequence : Vente Comptoir avec Deduction Atomique ACID et Alerte',
    width: 1280,
    height: 820,
    zoom: 1.0,
    code: `
sequenceDiagram
    autonumber
    actor V as Vendeur Comptoir
    participant UI as Interface Caisse React
    participant API as Controleur Mouvements Express
    participant Alert as AlerteService
    participant DB as Base Prisma SQLite/PostgreSQL

    V->>UI: Saisit Produit, Quantite, Mode (Wave/OM/Especes)
    UI->>API: POST /api/mouvements/vente (Bearer JWT VENDEUR)
    activate API
    API->>DB: Rechercher StockDepot (produitId, depotId)
    DB-->>API: Quantite disponible (ex: 25 sacs)
    alt Quantite demandee > Stock disponible
        API-->>UI: HTTP 400 Bad Request ("Stock insuffisant")
        UI-->>V: Alerte visuelle : Vente refusee
    else Stock suffisant
        Note over API,DB: Transaction ACID prisma.$transaction
        API->>DB: UPDATE StockDepot SET quantite = quantite - qte
        API->>DB: INSERT INTO Mouvement (type: SORTIE, ref: REC-XXXX)
        DB-->>API: Commit confirme
        API->>Alert: Verifier seuil minimal (nouveauStock <= stockMin)
        Alert->>DB: INSERT HistoriqueAlerte si seuil atteint
        API-->>UI: HTTP 201 Created + Ticket Recu
        deactivate API
        UI-->>V: Affichage Ticket Imprimable & Stock mis a jour
    end
`,
  },
  {
    name: 'diag_uasz_04_seq_ajout_produit_vendeur.png',
    title: 'Diagramme de Sequence : Ajout d un Nouveau Produit par le Vendeur / Gestionnaire',
    width: 1280,
    height: 780,
    zoom: 1.0,
    code: `
sequenceDiagram
    autonumber
    actor Vend as Vendeur / Gestionnaire / Admin
    participant Form as Modale ProduitForm (React)
    participant Auth as Middleware JWT & requireRole
    participant Ctrl as Route POST /api/produits
    participant DB as Base Prisma ORM

    Vend->>Form: Clique "+ Nouveau Produit" & remplit fiche (Nom, Prix, StockMin, Photo)
    Form->>Auth: POST /api/produits (Bearer Token)
    Auth->>Auth: Verifier role in [ADMIN, GESTIONNAIRE, VENDEUR]
    alt Role non autorise (ex: USER / FOURNISSEUR)
        Auth-->>Form: HTTP 403 Forbidden ("Privileges insuffisants")
    else Role autorise (VENDEUR, GESTIONNAIRE ou ADMIN)
        Auth->>Ctrl: Transmettre requete validee (Zod Schema)
        Ctrl->>DB: Verifier unicite codeBarres EAN (604XXXXXXXXX)
        Ctrl->>DB: INSERT INTO Produit (nom, prixAchat, prixVente, stockMin, familleId)
        Ctrl->>DB: Initialiser StockDepot pour chaque depot actif
        DB-->>Ctrl: Produit cree avec relations
        Ctrl-->>Form: HTTP 201 Created (Produit enregistre)
        Form-->>Vend: Notification Succes & Rafraichissement Catalogue TanStack Query
    end
`,
  },
  {
    name: 'diag_uasz_05_seq_inscription_admin.png',
    title: 'Diagramme de Sequence : Inscription Publique et Validation par l Administrateur',
    width: 1280,
    height: 760,
    zoom: 1.0,
    code: `
sequenceDiagram
    autonumber
    actor Cand as Candidat Utilisateur
    participant LoginUI as Page /login (Onglet Inscription)
    participant API as API Auth & Utilisateurs
    actor Admin as Administrateur
    participant DB as Base Prisma ORM

    Cand->>LoginUI: Soumet inscription (Nom, Email, Telephone, Role souhaite)
    LoginUI->>API: POST /api/auth/register
    API->>DB: Hasher mot de passe (Bcrypt cost 10) & INSERT User (actif = false)
    DB-->>API: Compte cree en attente
    API-->>LoginUI: HTTP 201 ("En attente d approbation par l Administrateur")
    Note over Cand,API: Toute tentative de login renvoie HTTP 403 tant que actif = false
    Admin->>API: PUT /api/utilisateurs/:id { actif: true }
    API->>DB: UPDATE User SET actif = true
    DB-->>API: Compte active
    API-->>Admin: Confirmation d activation du profil
`,
  },
  {
    name: 'diag_uasz_06_activites_vente_stock.png',
    title: 'Diagramme d Activites UML : Processus Metier Vente, Stock et Alerte Reappro',
    width: 960,
    height: 980,
    zoom: 1.0,
    code: `
flowchart TD
    Start(("Debut")) --> A1["Vendeur selectionne l article au comptoir<br/>ou ajoute un nouveau produit"]
    A1 --> D1{"Produit deja au<br/>catalogue ?"}
    D1 -- Non --> A2["Creer fiche produit (POST /api/produits)<br/>& generer Code-Barres 604"]
    A2 --> A3["Verifier quantite disponible en depot"]
    D1 -- Oui --> A3
    A3 --> D2{"Stock suffisant<br/>(Stock >= Qte) ?"}
    D2 -- Non --> E1["Bloquer la vente (HTTP 400)<br/>Notifier Rupture au Gestionnaire"]
    E1 --> Stop1(("Fin Echec"))
    D2 -- Oui --> A4["Choisir mode d encaissement<br/>(Especes / Wave / Orange Money)"]
    A4 --> A5["Executer Transaction ACID :<br/>Deduire StockDepot & Creer Mouvement SORTIE"]
    A5 --> A6["Generer Recu Officiel REC-YYYYMMDD"]
    A6 --> D3{"Stock restant <=<br/>Seuil Minimum ?"}
    D3 -- Oui --> A7["Creer Alerte Critique au Centre des Alertes<br/>& Suggerer Bon de Commande Fournisseur"]
    D3 -- Non --> Stop2(("Fin Succes"))
    A7 --> Stop2

    classDef step fill:#FFFCFD,stroke:#202747,stroke-width:2px,color:#202747;
    classDef dec fill:#FDF2F6,stroke:#C96C8E,stroke-width:2px,color:#202747;
    classDef ok fill:#DDF4E8,stroke:#1B7340,stroke-width:2px,color:#1B7340;
    classDef err fill:#FCE8E8,stroke:#C53030,stroke-width:2px,color:#C53030;
    class A1,A2,A3,A4,A5,A6 step;
    class D1,D2,D3 dec;
    class Start,Stop2 ok;
    class E1,Stop1,A7 err;
`,
  },
  {
    name: 'diag_uasz_07_etats_transitions.png',
    title: 'Diagramme d Etats-Transitions UML : Cycle de Vie d un Bon de Commande',
    width: 1280,
    height: 520,
    zoom: 1.05,
    code: `
stateDiagram-v2
    direction LR
    [*] --> BROUILLON : Creation
    BROUILLON --> EN_ATTENTE : Soumission
    BROUILLON --> ANNULE : Abandon
    EN_ATTENTE --> VALIDE : Approbation
    VALIDE --> EN_PREPARATION : Preparation depot
    EN_PREPARATION --> RECU : Reception (+Stock)
    RECU --> SOLDE : Paiement Wave/OM
    RECU --> LITIGE : Ecart livraison
    LITIGE --> SOLDE : Resolution
    SOLDE --> [*] : Cloture
    ANNULE --> [*]
`,
  },
  {
    name: 'diag_uasz_08_composants.png',
    title: 'Diagramme de Composants UML (Architecture Modulaire Full-Stack)',
    width: 1280,
    height: 820,
    zoom: 1.0,
    code: `
flowchart TD
    subgraph ClientSPA ["Couche Presentation : Composants React 18 (SPA)"]
        C_Auth["AuthProvider & ProtectedRoute<br/>(6 Espaces Metiers)"]
        C_Dash["6 Dashboards Specialises<br/>(Admin, Gest, Vendeur, Cmd, Fourn, Client)"]
        C_AlertUI["Centre des Alertes Premium<br/>& Catalogue ProduitForm"]
        C_ApiSvc["Client HTTP Axios + Intercepteurs JWT<br/>& Cache TanStack Query v5"]
    end

    subgraph ServerAPI ["Couche Applicative : Serveur Unifie Node.js / Express"]
        M_Sec["Middlewares : Helmet, CORS,<br/>authenticateJWT, requireRole, Zod"]
        R_Core["Controleurs REST : Auth, Produits,<br/>Mouvements, Depots, Commandes"]
        S_Alert["AlerteService & Cron Scheduler<br/>(Detection Seuils & Peremptions)"]
        S_Wave["WaveService & Export PDFKit / ExcelJS"]
        Swag["Documentation Interactive<br/>Swagger OpenAPI 3.0 (/api-docs)"]
    end

    subgraph DataLayer ["Couche Persistance & Services Externes"]
        ORM["Prisma Client ORM<br/>(Transactions ACID)"]
        DB[("SGBD Relationnel<br/>SQLite 3 / PostgreSQL")]
        Ext["Passerelles Mobile Money<br/>Wave, Orange Money & SMS"]
    end

    C_Auth & C_Dash & C_AlertUI --> C_ApiSvc
    C_ApiSvc <-->|"JSON / HTTPS"| M_Sec
    M_Sec --> R_Core
    R_Core --> S_Alert & S_Wave & ORM
    S_Alert --> ORM
    ORM <--> DB
    S_Wave --> Ext

    classDef ui fill:#FDF2F6,stroke:#C96C8E,stroke-width:2px,color:#202747;
    classDef api fill:#EFF6FF,stroke:#1D4ED8,stroke-width:2px,color:#1E3A8A;
    classDef db fill:#DDF4E8,stroke:#1B7340,stroke-width:2px,color:#1B7340;
    class C_Auth,C_Dash,C_AlertUI,C_ApiSvc ui;
    class M_Sec,R_Core,S_Alert,S_Wave,Swag api;
    class ORM,DB,Ext db;
`,
  },
  {
    name: 'diag_uasz_09_packages.png',
    title: 'Diagramme de Packages UML (Organisation du Code Source)',
    width: 1260,
    height: 700,
    zoom: 1.02,
    code: `
flowchart LR
    subgraph PKG_FRONT ["Package frontend/src"]
        direction TB
        P_Pages["pages/<br/>(Dashboard, Alertes, Produits,<br/>Ventes, Stock, Commandes,<br/>Parametres, LitigesAvis...)"]
        P_Comp["components/<br/>(Sidebar, Navbar, Layout,<br/>WaveModal, QRCodeModal...)"]
        P_Hooks["hooks/<br/>(useAuth, useAlerts)"]
        P_Services["services/ & types/<br/>(api.ts, index.ts)"]
        P_Pages --> P_Comp & P_Hooks & P_Services
        P_Comp --> P_Hooks
        P_Hooks --> P_Services
    end

    subgraph PKG_BACK ["Package backend/src"]
        direction TB
        B_Routes["routes/<br/>(auth, produits, mouvements,<br/>alertes, commandes, rapports,<br/>utilisateurs, avis, litiges)"]
        B_Mid["middlewares/<br/>(auth.ts, errorHandler.ts,<br/>upload.ts)"]
        B_Svc["services/<br/>(alerteService.ts,<br/>waveService.ts, pdfService.ts)"]
        B_Cfg["config/ & prisma/<br/>(prisma.ts, env.ts, schema.prisma)"]
        B_Tests["tests/<br/>(unit/ & integration/ Vitest)"]
        B_Routes --> B_Mid & B_Svc & B_Cfg
        B_Svc --> B_Cfg
        B_Tests --> B_Routes & B_Svc
    end

    P_Services -.->|"Appels REST /api/*"| B_Routes

    classDef pf fill:#F5F3FF,stroke:#7C3AED,stroke-width:2px,color:#202747;
    classDef pb fill:#EFF6FF,stroke:#1D4ED8,stroke-width:2px,color:#1E3A8A;
    class P_Pages,P_Comp,P_Hooks,P_Services pf;
    class B_Routes,B_Mid,B_Svc,B_Cfg,B_Tests pb;
`,
  },
  {
    name: 'diag_uasz_10_classes.png',
    title: 'Diagramme de Classes UML Conceptuel de StockPro Ziguinchor',
    width: 1350,
    height: 980,
    zoom: 0.96,
    code: `
classDiagram
    class User {
        +String id
        +String prenom
        +String nom
        +String email
        +String passwordHash
        +Role role
        +Boolean actif
    }
    class Produit {
        +String id
        +String nom
        +String codeBarres
        +Float prixAchat
        +Float prixVente
        +Int stockMin
        +DateTime datePeremption
        +Boolean actif
    }
    class Famille {
        +String id
        +String nom
    }
    class Depot {
        +String id
        +String nom
        +String adresse
    }
    class StockDepot {
        +String id
        +Int quantite
    }
    class Mouvement {
        +String id
        +TypeMouvement type
        +Int quantite
        +String motif
        +DateTime createdAt
    }
    class Fournisseur {
        +String id
        +String nom
        +String telephone
        +String email
    }
    class BonCommande {
        +String id
        +String numero
        +StatutCommande statut
        +Float montantTotal
    }
    class LigneCommande {
        +String id
        +Int quantite
        +Float prixUnitaire
    }
    class Alerte {
        +String id
        +TypeAlerte type
        +Int seuil
        +Boolean active
    }
    class Litige {
        +String id
        +String reference
        +String statut
        +String priorite
    }

    Famille "1" --> "*" Produit : categorise
    Fournisseur "1" --> "*" Produit : fournit
    Produit "1" --> "*" StockDepot : reparti dans
    Depot "1" --> "*" StockDepot : heberge
    User "1" --> "*" Mouvement : enregistre
    Produit "1" --> "*" Mouvement : impacte
    Fournisseur "1" --> "*" BonCommande : recoit
    BonCommande "1" --> "1..*" LigneCommande : contient
    Produit "1" --> "*" LigneCommande : reference
    Produit "1" --> "*" Alerte : surveille par
    User "1" --> "*" Litige : declare/traite
`,
  },
  {
    name: 'diag_uasz_11_objets.png',
    title: 'Diagramme d Objets UML : Instance Reelle de Vente et Alerte a Ziguinchor',
    width: 1240,
    height: 620,
    zoom: 1.04,
    code: `
flowchart LR
    U1["<b><u>vendeur1 : User</u></b><br/>prenom = 'Ousmane'<br/>nom = 'Fall'<br/>role = VENDEUR<br/>actif = true"]
    M1["<b><u>mouv88 : Mouvement</u></b><br/>type = SORTIE<br/>quantite = 8<br/>motif = 'Vente Caisse Wave'"]
    P1["<b><u>prodCiment : Produit</u></b><br/>nom = 'Ciment SOCOCIM 50 kg'<br/>codeBarres = '604100234501'<br/>prixVente = 4800 FCFA<br/>stockMin = 20"]
    SD1["<b><u>sdEscale : StockDepot</u></b><br/>quantite = 12<br/>(Sous le seuil minimal 20)"]
    D1["<b><u>depEscale : Depot</u></b><br/>nom = 'Magasin Principal Escale'<br/>ville = 'Ziguinchor'"]
    AL1["<b><u>alerteCim : Alerte</u></b><br/>type = RUPTURE_IMMINENTE<br/>seuil = 20<br/>active = true"]

    U1 -->|"effectue"| M1
    M1 -->|"porte sur"| P1
    P1 -->|"stock physique"| SD1
    SD1 -->|"localise a"| D1
    P1 -->|"declenche"| AL1

    classDef obj fill:#FFFCFD,stroke:#202747,stroke-width:2px,color:#202747,text-align:left;
    classDef alertObj fill:#FDF2F6,stroke:#C96C8E,stroke-width:2.5px,color:#202747,text-align:left;
    class U1,M1,P1,SD1,D1 obj;
    class AL1 alertObj;
`,
  },
  {
    name: 'diag_uasz_12_deploiement.png',
    title: 'Diagramme de Deploiement Physique & Architecture Cloud Unifiee',
    width: 1260,
    height: 760,
    zoom: 1.02,
    code: `
flowchart TD
    subgraph PostesClients ["Noeuds Clients Multi-Supports (Ziguinchor & Mobilite)"]
        PC_Dir["Poste Direction & Gestionnaire<br/>(Navigateur Desktop HTTPS)"]
        POS_Vend["Terminal Caisse Vendeur<br/>(Ecran Comptoir / Douchette EAN)"]
        Mob_Cli["Smartphone Client & Fournisseur<br/>(Interface Responsive 4G/Wi-Fi)"]
    end

    subgraph CloudNode ["Environnement Cloud Unifie (Vercel Serverless Node 22 / Conteneur Docker)"]
        CDN["Distribution Statique SPA<br/>(Bundle React 18 + Vite Minifie)"]
        Runtime["Serveur Unifie Express + API REST<br/>(/api/*, /api-docs Swagger, /health)"]
        DBCloud[("Persistance Relationnelle<br/>Prisma Engine Linux + SQLite / PostgreSQL")]
    end

    subgraph Partenaires ["Services Tiers & Operateurs Nationaux"]
        WaveAPI["Passerelle Wave Mobile Money"]
        OMAPI["Passerelle Sonatel Orange Money"]
        NotifAPI["Passerelle Email SMTP & SMS (+221)"]
    end

    PC_Dir & POS_Vend & Mob_Cli <-->|"HTTPS TLS 1.3"| CDN & Runtime
    Runtime <-->|"Transactions ACID"| DBCloud
    Runtime -->|"Webhooks & Notifications"| WaveAPI & OMAPI & NotifAPI

    classDef client fill:#EFF6FF,stroke:#1D4ED8,stroke-width:2px,color:#1E3A8A;
    classDef cloud fill:#FDF2F6,stroke:#C96C8E,stroke-width:2px,color:#202747;
    classDef ext fill:#DDF4E8,stroke:#1B7340,stroke-width:2px,color:#1B7340;
    class PC_Dir,POS_Vend,Mob_Cli client;
    class CDN,Runtime,DBCloud cloud;
    class WaveAPI,OMAPI,NotifAPI ext;
`,
  },
];

const onlyFilter = process.argv[2] || '';
for (const d of diagrams.filter((item) => !onlyFilter || item.name.includes(onlyFilter))) {
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 14px 22px;
      background: #ffffff;
      font-family: Arial, Helvetica, sans-serif;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    h2 {
      color: #1e3a8a;
      font-size: 23px;
      font-weight: 800;
      margin: 0 0 10px 0;
      padding-bottom: 7px;
      border-bottom: 3px solid #C96C8E;
      flex-shrink: 0;
    }
    #wrap {
      flex: 1;
      min-height: 0;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
    }
    .mermaid {
      display: flex;
      justify-content: center;
      align-items: center;
    }
    svg foreignObject {
      overflow: visible !important;
    }
    .label {
      padding: 0 5px !important;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <h2>${d.title}</h2>
  <div id="wrap">
    <div class="mermaid">
${d.code.trim()}
    </div>
  </div>
  <script>
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      themeVariables: {
        fontSize: '17px',
        fontFamily: 'Arial, Helvetica, sans-serif',
        nodeTextColor: '#0f172a',
        edgeLabelBackground: '#ffffff',
      },
      flowchart: { useMaxWidth: false, htmlLabels: true, padding: 22, nodeSpacing: 32, rankSpacing: 38, curve: 'basis' },
      sequence: { useMaxWidth: false, actorFontSize: '17px', messageFontSize: '16px', noteFontSize: '15px', mirrorActors: true },
      state: { useMaxWidth: false, padding: 16 },
      class: { useMaxWidth: false, htmlLabels: false }
    });

    window.addEventListener('DOMContentLoaded', async () => {
      await mermaid.run();
      const wrap = document.getElementById('wrap');
      const svg = document.querySelector('.mermaid svg');
      if (svg && wrap) {
        svg.removeAttribute('width');
        svg.removeAttribute('height');
        svg.style.maxWidth = 'none';
        svg.style.maxHeight = 'none';

        const vb = svg.getAttribute('viewBox');
        let vbW = 0, vbH = 0;
        if (vb) {
          const parts = vb.trim().split(/[\\s,]+/).map(Number);
          vbW = parts[2];
          vbH = parts[3];
        }
        if (!vbW || !vbH) {
          const bb = svg.getBBox();
          vbW = bb.width + 24;
          vbH = bb.height + 24;
          svg.setAttribute('viewBox', (bb.x - 12) + ' ' + (bb.y - 12) + ' ' + vbW + ' ' + vbH);
        } else {
          const parts = vb.trim().split(/[\\s,]+/).map(Number);
          svg.setAttribute('viewBox', (parts[0] - 10) + ' ' + (parts[1] - 10) + ' ' + (vbW + 20) + ' ' + (vbH + 20));
          vbW += 20;
          vbH += 20;
        }

        const availW = wrap.clientWidth - 16;
        const availH = wrap.clientHeight - 16;
        const scale = Math.min(availW / vbW, availH / vbH, 1.55);
        svg.style.width = Math.floor(vbW * scale) + 'px';
        svg.style.height = Math.floor(vbH * scale) + 'px';
      }
    });
  </script>
</body>
</html>`;

  fs.writeFileSync(TEMP_HTML, html, 'utf8');
  const outPath = path.join(CAPTURES_DIR, d.name);
  if (fs.existsSync(outPath)) fs.unlinkSync(outPath);

  const fileUrl = 'file:///' + TEMP_HTML.replace(/\\/g, '/');
  const cmd = `"${EDGE_PATH}" --headless=new --disable-gpu --force-device-scale-factor=2 --window-size=${d.width},${d.height} --virtual-time-budget=5000 --screenshot="${outPath}" "${fileUrl}"`;
  execSync(cmd, { stdio: 'pipe' });
  console.log(`Rendered ${d.name} (${fs.statSync(outPath).size} bytes)`);
}

if (fs.existsSync(TEMP_HTML)) fs.unlinkSync(TEMP_HTML);
console.log('ALL 12 UASZ DIAGRAMS RENDERED SUCCESSFULLY!');
