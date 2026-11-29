-- ==============================================================================
-- PROJET 1 : StockPro Ziguinchor - Gestion Intelligente des Stocks de Quincaillerie
-- Licence 3 Ingénierie Informatique - UASZ
-- Fichier : schema.sql (Base de Données PostgreSQL)
-- ==============================================================================

-- Suppression préalable des tables si existantes (ordre inverse des dépendances)
DROP TABLE IF EXISTS historique_operations CASCADE;
DROP TABLE IF EXISTS paiements CASCADE;
DROP TABLE IF EXISTS alertes CASCADE;
DROP TABLE IF EXISTS transferts CASCADE;
DROP TABLE IF EXISTS mouvements_stock CASCADE;
DROP TABLE IF EXISTS lignes_commande CASCADE;
DROP TABLE IF EXISTS bons_commande CASCADE;
DROP TABLE IF EXISTS fournisseurs CASCADE;
DROP TABLE IF EXISTS stocks CASCADE;
DROP TABLE IF EXISTS depots CASCADE;
DROP TABLE IF EXISTS produits CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS utilisateurs CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

-- 1. Table des Rôles (ADMIN, GESTIONNAIRE, VENDEUR)
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,      -- 'ROLE_ADMIN', 'ROLE_GESTIONNAIRE', 'ROLE_VENDEUR'
    libelle VARCHAR(100) NOT NULL,
    description TEXT
);

-- 2. Table des Utilisateurs
CREATE TABLE utilisateurs (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,   -- Haché en BCrypt
    telephone VARCHAR(30),
    role_id INT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    actif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Table des Catégories de Quincaillerie
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,     -- 'MATERIAUX', 'PLOMBERIE', 'ELECTRICITE', 'PEINTURE', 'QUINCAILLERIE'
    nom VARCHAR(100) NOT NULL,
    description TEXT
);

-- 4. Table des Produits
CREATE TABLE produits (
    id SERIAL PRIMARY KEY,
    reference VARCHAR(50) UNIQUE NOT NULL, -- Ex: 'CIM001', 'FER012'
    nom VARCHAR(200) NOT NULL,
    code_barres VARCHAR(50) UNIQUE,        -- EAN-13 (ex: '6041234567890')
    description TEXT,
    photo_url VARCHAR(255),
    categorie_id INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    prix_achat NUMERIC(12, 2) NOT NULL CHECK (prix_achat >= 0),
    prix_vente NUMERIC(12, 2) NOT NULL CHECK (prix_vente >= prix_achat),
    seuil_minimum INT NOT NULL DEFAULT 10 CHECK (seuil_minimum >= 0),
    date_peremption DATE,                  -- Pour peintures, colles, solvants
    actif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Table des Dépôts Physiques (Multi-dépôts Ziguinchor)
CREATE TABLE depots (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,     -- 'DEP-BOUTOUT', 'DEP-ESCALE', 'DEP-TILENE'
    nom VARCHAR(150) NOT NULL,
    localisation VARCHAR(200) NOT NULL,   -- 'Zone Industrielle Boutout', 'Rue du Commerce Escale'
    type VARCHAR(50) DEFAULT 'MAGASIN',    -- 'ENTREPOT', 'MAGASIN', 'BOUTIQUE'
    actif BOOLEAN DEFAULT TRUE
);

-- 6. Table des Stocks par Dépôt (Relation N:M Produit <-> Dépôt)
CREATE TABLE stocks (
    id SERIAL PRIMARY KEY,
    produit_id INT NOT NULL REFERENCES produits(id) ON DELETE CASCADE,
    depot_id INT NOT NULL REFERENCES depots(id) ON DELETE CASCADE,
    quantite_disponible INT NOT NULL DEFAULT 0 CHECK (quantite_disponible >= 0),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_produit_depot UNIQUE (produit_id, depot_id)
);

-- 7. Table des Fournisseurs
CREATE TABLE fournisseurs (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,     -- Ex: 'FOURN-001'
    nom VARCHAR(200) NOT NULL,
    telephone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    adresse VARCHAR(255) NOT NULL,        -- Ziguinchor, Dakar, etc.
    secteur_activite VARCHAR(150),
    actif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Table des Bons de Commande Fournisseur (Cycle: Brouillon -> Validé -> Reçu -> Soldé)
CREATE TABLE bons_commande (
    id SERIAL PRIMARY KEY,
    numero_bc VARCHAR(50) UNIQUE NOT NULL, -- Ex: 'BC-2026-0001'
    fournisseur_id INT NOT NULL REFERENCES fournisseurs(id) ON DELETE RESTRICT,
    statut VARCHAR(30) NOT NULL DEFAULT 'BROUILLON' 
        CHECK (statut IN ('BROUILLON', 'VALIDE', 'RECU', 'SOLDE', 'ANNULE')),
    montant_total NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (montant_total >= 0),
    depot_livraison_id INT REFERENCES depots(id) ON DELETE SET NULL,
    cree_par INT NOT NULL REFERENCES utilisateurs(id) ON DELETE RESTRICT,
    date_emission TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_validation TIMESTAMP,
    date_reception TIMESTAMP,
    date_solde TIMESTAMP
);

-- 9. Table des Lignes de Bon de Commande
CREATE TABLE lignes_commande (
    id SERIAL PRIMARY KEY,
    bon_commande_id INT NOT NULL REFERENCES bons_commande(id) ON DELETE CASCADE,
    produit_id INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite_commandee INT NOT NULL CHECK (quantite_commandee > 0),
    quantite_recue INT NOT NULL DEFAULT 0 CHECK (quantite_recue >= 0),
    prix_unitaire NUMERIC(12, 2) NOT NULL CHECK (prix_unitaire >= 0),
    sous_total NUMERIC(12, 2) GENERATED ALWAYS AS (quantite_commandee * prix_unitaire) STORED
);

-- 10. Table des Mouvements de Stock (Traçabilité stricte)
CREATE TABLE mouvements_stock (
    id SERIAL PRIMARY KEY,
    produit_id INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    depot_id INT NOT NULL REFERENCES depots(id) ON DELETE RESTRICT,
    utilisateur_id INT NOT NULL REFERENCES utilisateurs(id) ON DELETE RESTRICT,
    type_mouvement VARCHAR(50) NOT NULL 
        CHECK (type_mouvement IN ('ENTREE_RECEPTION', 'SORTIE_VENTE', 'SORTIE_CASSE', 'SORTIE_VOL', 'AJUSTEMENT_INVENTAIRE', 'TRANSFERT_SORTIE', 'TRANSFERT_ENTREE')),
    quantite INT NOT NULL CHECK (quantite != 0), -- Positif pour entrée, négatif pour sortie
    quantite_avant INT NOT NULL,
    quantite_apres INT NOT NULL,
    reference_document VARCHAR(100),            -- N° Reçu 'REC-XXXXXXXX' ou N° BC 'BC-XXXX'
    motif TEXT,
    date_mouvement TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. Table des Transferts Inter-Dépôts
CREATE TABLE transferts (
    id SERIAL PRIMARY KEY,
    numero_transfert VARCHAR(50) UNIQUE NOT NULL, -- Ex: 'TRF-2026-0001'
    depot_source_id INT NOT NULL REFERENCES depots(id) ON DELETE RESTRICT,
    depot_destination_id INT NOT NULL REFERENCES depots(id) ON DELETE RESTRICT,
    produit_id INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite INT NOT NULL CHECK (quantite > 0),
    utilisateur_id INT NOT NULL REFERENCES utilisateurs(id) ON DELETE RESTRICT,
    date_transfert TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    motif VARCHAR(255),
    CONSTRAINT chk_depots_differents CHECK (depot_source_id != depot_destination_id)
);

-- 12. Table des Alertes Automatiques (Stock minimum & Péremption)
CREATE TABLE alertes (
    id SERIAL PRIMARY KEY,
    produit_id INT NOT NULL REFERENCES produits(id) ON DELETE CASCADE,
    depot_id INT REFERENCES depots(id) ON DELETE CASCADE,
    type_alerte VARCHAR(50) NOT NULL 
        CHECK (type_alerte IN ('STOCK_MINIMUM', 'PEREMPTION_J30', 'PEREMPTION_J7', 'RUPTURE_COMPLETE')),
    niveau_gravite VARCHAR(20) NOT NULL DEFAULT 'MOYEN'
        CHECK (niveau_gravite IN ('FAIBLE', 'MOYEN', 'URGENT', 'CRITIQUE')),
    message TEXT NOT NULL,
    quantite_actuelle INT,
    seuil_reference INT,
    resolue BOOLEAN DEFAULT FALSE,
    notif_email_envoyee BOOLEAN DEFAULT FALSE,
    notif_sms_envoyee BOOLEAN DEFAULT FALSE,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_resolution TIMESTAMP
);

-- 13. Table des Paiements Fournisseurs (Simulation Wave Sandbox)
CREATE TABLE paiements (
    id SERIAL PRIMARY KEY,
    bon_commande_id INT NOT NULL REFERENCES bons_commande(id) ON DELETE RESTRICT,
    montant NUMERIC(12, 2) NOT NULL CHECK (montant > 0),
    methode_paiement VARCHAR(50) NOT NULL DEFAULT 'WAVE_SANDBOX'
        CHECK (methode_paiement IN ('WAVE_SANDBOX', 'ORANGE_MONEY', 'ESPECES', 'CHEQUE')),
    statut VARCHAR(30) NOT NULL DEFAULT 'EN_ATTENTE'
        CHECK (statut IN ('EN_ATTENTE', 'PAYE', 'LITIGE', 'REMBOURSE')),
    reference_transaction VARCHAR(100) UNIQUE, -- ID transaction Wave
    numero_telephone_debite VARCHAR(30),        -- Ex: '+221771234567'
    date_initiation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_confirmation TIMESTAMP
);

-- 14. Table d'Historique Global des Opérations (Audit Trail)
CREATE TABLE historique_operations (
    id SERIAL PRIMARY KEY,
    utilisateur_id INT REFERENCES utilisateurs(id) ON DELETE SET NULL,
    entite_concernee VARCHAR(50) NOT NULL,     -- 'PRODUIT', 'VENTE', 'FOURNISSEUR', 'COMMANDE'
    action_effectuee VARCHAR(50) NOT NULL,     -- 'CREATION', 'MODIFICATION', 'SUPPRESSION', 'VALIDATION'
    details JSONB,                              -- Anciennes et nouvelles valeurs
    adresse_ip VARCHAR(50),
    date_operation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 15. Table des Ventes Comptoir & Tickets (Caisse Vendeur - Interface 08 & 22)
CREATE TABLE ventes (
    id SERIAL PRIMARY KEY,
    reference VARCHAR(50) UNIQUE NOT NULL,      -- Ex: 'REC-20261125-4683'
    vendeur_id INT NOT NULL REFERENCES utilisateurs(id) ON DELETE RESTRICT,
    client_id INT REFERENCES utilisateurs(id) ON DELETE SET NULL,
    depot_id INT NOT NULL REFERENCES depots(id) ON DELETE RESTRICT,
    client_nom VARCHAR(150),
    client_telephone VARCHAR(30),
    total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 16. Table des Lignes de Vente (prix unitaire figé au moment de la vente)
CREATE TABLE lignes_vente (
    id SERIAL PRIMARY KEY,
    vente_id INT NOT NULL REFERENCES ventes(id) ON DELETE CASCADE,
    produit_id INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite INT NOT NULL CHECK (quantite > 0),
    prix_unitaire NUMERIC(12, 2) NOT NULL CHECK (prix_unitaire >= 0),
    sous_total NUMERIC(12, 2) NOT NULL CHECK (sous_total >= 0)
);

-- 17. Table des Paiements Ventes Comptoir (Espèces, Wave, Orange Money)
CREATE TABLE paiements_ventes (
    id SERIAL PRIMARY KEY,
    vente_id INT UNIQUE NOT NULL REFERENCES ventes(id) ON DELETE CASCADE,
    mode VARCHAR(30) NOT NULL CHECK (mode IN ('ESPECES', 'WAVE', 'ORANGE_MONEY')),
    montant NUMERIC(12, 2) NOT NULL CHECK (montant > 0),
    reference VARCHAR(100),
    statut VARCHAR(30) NOT NULL DEFAULT 'PAYE' CHECK (statut IN ('EN_ATTENTE', 'PAYE', 'ECHOUE')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 18. Table des Commandes Clients BTP (Boutique en ligne - Interface 19)
CREATE TABLE commandes_client (
    id SERIAL PRIMARY KEY,
    reference VARCHAR(50) UNIQUE NOT NULL,      -- Ex: 'CC-2026-0001'
    client_id INT NOT NULL REFERENCES utilisateurs(id) ON DELETE RESTRICT,
    statut VARCHAR(30) NOT NULL DEFAULT 'EN_ATTENTE'
        CHECK (statut IN ('EN_ATTENTE', 'CONFIRMEE', 'LIVREE', 'ANNULEE')),
    total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 19. Table des Lignes de Commandes Clients BTP
CREATE TABLE lignes_commande_client (
    id SERIAL PRIMARY KEY,
    commande_client_id INT NOT NULL REFERENCES commandes_client(id) ON DELETE CASCADE,
    produit_id INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite INT NOT NULL CHECK (quantite > 0),
    prix_unitaire NUMERIC(12, 2) NOT NULL CHECK (prix_unitaire >= 0),
    sous_total NUMERIC(12, 2) NOT NULL CHECK (sous_total >= 0)
);

-- Index pour accélérer les requêtes fréquentes
CREATE INDEX idx_produits_code_barres ON produits(code_barres);
CREATE INDEX idx_produits_reference ON produits(reference);
CREATE INDEX idx_stocks_depot ON stocks(depot_id);
CREATE INDEX idx_stocks_produit ON stocks(produit_id);
CREATE INDEX idx_mouvements_produit ON mouvements_stock(produit_id);
CREATE INDEX idx_mouvements_date ON mouvements_stock(date_mouvement);
CREATE INDEX idx_alertes_resolue ON alertes(resolue);
