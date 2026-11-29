# 📐 Documentation Technique UML — StockPro Ziguinchor

Ce document regroupe l'ensemble des diagrammes UML modélisant l'architecture métier, structurelle et dynamique de la plateforme **StockPro Ziguinchor**.

---

## 1. Diagramme des Cas d'Utilisation (Use Case Diagram)

Ce diagramme illustre les interactions des différents acteurs avec le système selon leur rôle :
- **Administrateur** : Accès total, gestion des utilisateurs, paramétrage global.
- **Gestionnaire de stock** : Gestion des catalogues, réceptions, commandes fournisseurs, alertes, transferts et inventaires.
- **Vendeur** : Sorties de stock (vente comptoir), consultation du catalogue produit et consultation des niveaux de stock.

```mermaid
graph TD
    subgraph Acteurs
        Admin["👤 Administrateur"]
        Gest["👤 Gestionnaire de stock"]
        Vend["👤 Vendeur"]
    end

    subgraph Module Authentification
        UC_Login(["S'authentifier (JWT)"])
        UC_Users(["Gérer les utilisateurs"])
    end

    subgraph Module Catalogue & Stock
        UC_Produits(["Gérer les produits & catégories (CRUD)"])
        UC_Depots(["Gérer les dépôts (Magasin, Entrepôt)"])
        UC_Mouv(["Enregistrer mouvements (Entrée, Casse, Vol)"])
        UC_Vente(["Enregistrer une sortie vente comptoir"])
        UC_Transfert(["Effectuer un transfert inter-dépôts"])
        UC_Inventaire(["Effectuer un ajustement d'inventaire"])
    end

    subgraph Module Achats & Fournisseurs
        UC_Fournisseurs(["Gérer les fournisseurs"])
        UC_Commande(["Gérer les bons de commande"])
        UC_PaiementWave(["Régler fournisseur via Wave Mobile Money"])
    end

    subgraph Module Alertes & Décisionnel
        UC_Alertes(["Configurer & recevoir alertes (seuil, péremption)"])
        UC_Dashboard(["Consulter tableau de bord analytique"])
        UC_Exports(["Exporter rapports (PDF / Excel)"])
    end

    Admin --> UC_Login
    Admin --> UC_Users
    Admin --> UC_Dashboard
    Admin --> UC_Alertes

    Gest --> UC_Login
    Gest --> UC_Produits
    Gest --> UC_Depots
    Gest --> UC_Mouv
    Gest --> UC_Transfert
    Gest --> UC_Inventaire
    Gest --> UC_Fournisseurs
    Gest --> UC_Commande
    Gest --> UC_PaiementWave
    Gest --> UC_Dashboard
    Gest --> UC_Exports
    Gest --> UC_Alertes

    Vend --> UC_Login
    Vend --> UC_Vente
    Vend --> UC_Produits
```

---

## 2. Diagramme de Classes Métier (Class Diagram)

Modélise les entités de données gérées par l'ORM Prisma et leurs associations relationnelles.

```mermaid
classDiagram
    class User {
        +String id
        +String email
        +String motDePasse
        +String nom
        +String prenom
        +Role role
        +Boolean actif
        +DateTime createdAt
        +DateTime updatedAt
    }

    class Role {
        <<enumeration>>
        ADMIN
        GESTIONNAIRE
        VENDEUR
    }

    class Categorie {
        +String id
        +String nom
        +String famille
        +String sousFamille
        +String description
    }

    class Produit {
        +String id
        +String codeBarres
        +String nom
        +String description
        +Float prixAchat
        +Float prixVente
        +Int seuilMinimum
        +DateTime datePeremption
        +String photoUrl
        +String unite
        +String categorieId
    }

    class Depot {
        +String id
        +String code
        +String nom
        +String adresse
        +String type
        +Boolean actif
    }

    class StockDepot {
        +String id
        +String produitId
        +String depotId
        +Int quantite
        +DateTime derniereMaj
    }

    class MouvementStock {
        +String id
        +String produitId
        +String depotSourceId
        +String depotCibleId
        +Int quantite
        +TypeMouvement type
        +String motif
        +String referenceDoc
        +String utilisateurId
        +DateTime dateMouvement
    }

    class TypeMouvement {
        <<enumeration>>
        ENTREE_RECEPTION
        SORTIE_VENTE
        SORTIE_CASSE
        SORTIE_VOL
        AJUSTEMENT
        TRANSFERT
    }

    class Fournisseur {
        +String id
        +String nom
        +String contactNom
        +String telephone
        +String email
        +String adresse
        +String ville
        +String compteWave
    }

    class BonCommande {
        +String id
        +String numero
        +String fournisseurId
        +StatutCommande statut
        +Float montantTotal
        +StatutPaiement statutPaiement
        +String referenceWave
        +String motifLitige
        +DateTime dateValidation
        +DateTime dateReception
    }

    class StatutCommande {
        <<enumeration>>
        BROUILLON
        VALIDE
        RECU
        SOLDE
    }

    class StatutPaiement {
        <<enumeration>>
        NON_PAYE
        EN_ATTENTE
        PAYE
        LITIGE
    }

    class LigneCommande {
        +String id
        +String bonCommandeId
        +String produitId
        +Int quantiteCommandee
        +Int quantiteRecue
        +Float prixUnitaire
    }

    class Alerte {
        +String id
        +String produitId
        +TypeAlerte type
        +NiveauAlerte niveau
        +String message
        +Boolean resolue
        +DateTime dateDeclenchement
    }

    User "1" --> "*" MouvementStock : enregistre
    User "1" --> "*" BonCommande : cree
    Categorie "1" --> "*" Produit : classifie
    Produit "1" --> "*" StockDepot : stocke dans
    Depot "1" --> "*" StockDepot : contient
    Produit "1" --> "*" MouvementStock : concerne
    Depot "1" --> "*" MouvementStock : source/cible
    Fournisseur "1" --> "*" BonCommande : recoit
    BonCommande "1" --> "*" LigneCommande : compose de
    Produit "1" --> "*" LigneCommande : concerne
    Produit "1" --> "*" Alerte : genere
```

---

## 3. Diagramme de Séquence 1 : Workflow Bon de Commande & Paiement Wave

Illustre le cycle complet d'un bon de commande, de sa création à la réception physique avec mise à jour du stock, jusqu'au règlement Mobile Money via l'API Wave sandbox.

```mermaid
sequenceDiagram
    autonumber
    actor Gest as Gestionnaire de stock
    participant Front as Frontend (React SPA)
    participant Back as API Express
    participant Wave as Wave Sandbox Gateway
    participant DB as Base de données (PostgreSQL)

    Gest->>Front: Crée bon de commande (fournisseur, lignes)
    Front->>Back: POST /api/commandes
    Back->>DB: Insère BonCommande (Statut: BROUILLON)
    DB-->>Back: Commande créée
    Back-->>Front: 201 Created

    Gest->>Front: Valide la commande
    Front->>Back: PATCH /api/commandes/:id/statut (VALIDE)
    Back->>DB: Update statut = VALIDE
    Back-->>Front: 200 OK

    Gest->>Front: Clique "Régler par Wave"
    Front->>Back: POST /api/commandes/:id/paiement-wave (phone, montant)
    Back->>Wave: POST /checkout/sessions (simulation transfert)
    Wave-->>Back: { waveTxId, status: "SUCCESS" }
    Back->>DB: Update statutPaiement = PAYE, refWave = waveTxId
    Back-->>Front: { statutPaiement: "PAYE", txId: "wv_xxx" }
    Front-->>Gest: Confirmation paiement instantané Wave (Vert)

    Gest->>Front: Réceptionne la marchandise
    Front->>Back: POST /api/commandes/:id/receptionner (depotId, quantites)
    Back->>DB: Transaction: Update BonCommande (RECU/SOLDE) + Insert MouvementStock (ENTREE) + Update StockDepot
    DB-->>Back: Commit Transaction
    Back-->>Front: Stock augmenté + Commande soldée
    Front-->>Gest: Notification de mise à jour réussie
```

---

## 4. Diagramme de Séquence 2 : Surveillance Automatique & Génération d'Alertes

Illustre le processus périodique (Cron job) de détection des ruptures imminentes et des produits proches de péremption, avec notification multicanale (Email + SMS Africa's Talking).

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Service Cron (Node-cron)
    participant AlerteSvc as AlerteService
    participant DB as PostgreSQL
    participant Email as Nodemailer (SMTP)
    participant SMS as Africa's Talking (SMS Gateway)
    actor Gest as Gestionnaire / Admin

    Note over Cron: Déclenchement automatique toutes les heures
    Cron->>AlerteSvc: executerVerificationAlertes()
    AlerteSvc->>DB: SELECT * FROM Produit WITH StockTotal
    DB-->>AlerteSvc: Liste des stocks par produit & dépôts

    loop Pour chaque produit
        alt StockTotal <= seuilMinimum
            AlerteSvc->>DB: INSERT Alerte (Type: RUPTURE_STOCK, Niveau: CRITIQUE)
            AlerteSvc->>Email: sendMail(admin, "Alerte Rupture : Produit sous seuil")
            AlerteSvc->>SMS: sendSMS("+221xxxxxxxxx", "URGENT StockPro: Rupture produit X")
        end

        alt DatePeremption <= Aujourd'hui + 7 jours
            AlerteSvc->>DB: INSERT Alerte (Type: PEREMPTION_IMMINENTE, Niveau: CRITIQUE)
            AlerteSvc->>Email: sendMail(admin, "Péremption J-7 produit Y")
        else DatePeremption <= Aujourd'hui + 30 jours
            AlerteSvc->>DB: INSERT Alerte (Type: PEREMPTION_PROCHE, Niveau: AVERTISSEMENT)
        end
    end

    Gest->>AlerteSvc: GET /api/alertes?statut=actives
    AlerteSvc-->>Gest: Liste des alertes temps réel + badge clignotant
```

---

## 5. Diagramme de Séquence 3 : Transfert Inter-Dépôts (Magasin Principal ↔ Entrepôt)

Illustre la traçabilité complète et l'atomicité lors d'un déplacement de marchandises d'un site à un autre.

```mermaid
sequenceDiagram
    autonumber
    actor Gest as Gestionnaire
    participant Front as Frontend Web
    participant Back as API Express
    participant DB as PostgreSQL (Prisma $transaction)

    Gest->>Front: Sélectionne Produit, Dépôt Source (Entrepôt), Dépôt Cible (Magasin), Qté = 50
    Front->>Back: POST /api/mouvements/transfert
    Back->>DB: Démarre transaction SQL
    Back->>DB: Vérifier stock disponible (Entrepôt >= 50)
    alt Stock insuffisant
        DB-->>Back: Stock actuel < 50
        Back-->>Front: 400 Bad Request (Stock source insuffisant)
    else Stock suffisant
        Back->>DB: UPDATE StockDepot (Entrepôt : quantite - 50)
        Back->>DB: UPDATE StockDepot (Magasin : quantite + 50)
        Back->>DB: INSERT MouvementStock (TRANSFERT, refDoc, userId)
        DB-->>Back: Commit réussi
        Back-->>Front: 201 Created (Transfert validé)
        Front-->>Gest: Affichage confirmation + téléchargement bon de transfert PDF
    end
```
