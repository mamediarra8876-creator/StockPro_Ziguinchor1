-- ==============================================================================
-- PROJET 1 : StockPro Ziguinchor - Gestion Intelligente des Stocks de Quincaillerie
-- Licence 3 Ingénierie Informatique - UASZ
-- Fichier : data.sql (Jeu d'Essai Réaliste pour PostgreSQL)
-- ==============================================================================

-- 1. Insertion des Rôles
INSERT INTO roles (code, libelle, description) VALUES
('ROLE_ADMIN', 'Administrateur', 'Accès complet, gestion des utilisateurs, dépôts, rapports financiers et audit'),
('ROLE_GESTIONNAIRE', 'Gestionnaire de Stock', 'Gestion physique des produits, réceptions, transferts, alertes et bons de commande'),
('ROLE_VENDEUR', 'Vendeur Commercial', 'Ventes au comptoir, caisse enregistreuse, déduction de stock et édition de reçus');

-- 2. Insertion des Utilisateurs Démo
-- Les mots de passe sont hachés en BCrypt (ex: mot de passe en clair: 'Admin123!', 'Gestionnaire123!', 'Vendeur123!')
INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, telephone, role_id, actif) VALUES
('DIOP', 'Mamadou', 'admin@stockpro.sn', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1qKq9b8S7c8R/0a.6s3rF1B1.3yC2a', '+221 77 123 45 67', 1, TRUE),
('SOW', 'Fatou', 'gestionnaire@stockpro.sn', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1qKq9b8S7c8R/0a.6s3rF1B1.3yC2a', '+221 78 234 56 78', 2, TRUE),
('FALL', 'Ousmane', 'vendeur@stockpro.sn', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1qKq9b8S7c8R/0a.6s3rF1B1.3yC2a', '+221 76 345 67 89', 3, TRUE);

-- 3. Insertion des Catégories de Quincaillerie
INSERT INTO categories (code, nom, description) VALUES
('MATERIAUX', 'Matériaux de Construction', 'Ciment, fer à béton, granulats, sable et briques'),
('PLOMBERIE', 'Plomberie & Sanitaire', 'Tuyauterie PVC, raccords, robinets, vannes et sanitaires'),
('ELECTRICITE', 'Électricité & Câblage', 'Câbles électriques, disjoncteurs, prises et éclairage chantier'),
('PEINTURE', 'Peinture & Étanchéité', 'Peintures intérieures/extérieures, vernis, pinceaux et résines'),
('QUINCAILLERIE', 'Quincaillerie Générale', 'Vis, clous, boulonnerie, serrures, cadenas et abrasifs');

-- 4. Insertion des Dépôts Physiques à Ziguinchor
INSERT INTO depots (code, nom, localisation, type, actif) VALUES
('DEP-BOUTOUT', 'Entrepôt Central Boutout', 'Zone Industrielle de Boutout, Ziguinchor', 'ENTREPOT', TRUE),
('DEP-ESCALE', 'Magasin Central Escale', 'Rue du Commerce, Quartier Escale, Ziguinchor', 'MAGASIN', TRUE),
('DEP-TILENE', 'Boutique Quincaillerie Tilène', 'Marché Tilène, Ziguinchor', 'BOUTIQUE', TRUE);

-- 5. Insertion des Fournisseurs
INSERT INTO fournisseurs (code, nom, telephone, email, adresse, secteur_activite, actif) VALUES
('FOURN-SOCOCIM', 'SOCOCIM Industries Sénégal', '+221 33 839 88 88', 'contact@sococim.sn', 'Rufisque / Agence Ziguinchor Boutout', 'Ciment et Liants hydrauliques', TRUE),
('FOURN-DANGOTE', 'Dangote Cement Senegal', '+221 33 869 30 30', 'commercial@dangote.sn', 'Dakar / Dépôt Régional Casamance', 'Ciment Portland', TRUE),
('FOURN-CMC', 'Comptoir Métallurgique Casamançais', '+221 33 991 12 34', 'info@cmc-ziguinchor.sn', 'Quartier Boucotte, Ziguinchor', 'Fer à béton, profilés et tôles', TRUE),
('FOURN-SEIGNEURIE', 'Seigneurie Peintures Sénégal', '+221 33 832 40 40', 'ventes@seigneurie.sn', 'Dakar / Distribution Sud', 'Peintures et revêtements', TRUE),
('FOURN-AFRICA-PVC', 'Africaine de Plomberie et PVC', '+221 77 555 44 33', 'africapvc@orange.sn', 'Ziguinchor Escale', 'Tuyaux PVC pression et évacuation', TRUE);

-- 6. Insertion des Produits de Quincaillerie
INSERT INTO produits (reference, nom, code_barres, description, photo_url, categorie_id, prix_achat, prix_vente, seuil_minimum, date_peremption, actif) VALUES
('CIM001', 'Ciment SOCOCIM 50kg CPJ 45', '6041001000018', 'Sac de ciment de haute résistance pour gros œuvre', '/images/ciment-sococim.jpg', 1, 4000.00, 4500.00, 50, NULL, TRUE),
('CIM002', 'Ciment Dangote 50kg Falcon 42.5', '6041001000025', 'Sac de ciment Portland composé Dangote 50kg', '/images/ciment-dangote.jpg', 1, 3900.00, 4400.00, 40, NULL, TRUE),
('FER012', 'Fer à béton Ø 12 mm FeE500 (Barre 12m)', '6041001000032', 'Barre de fer haute adhérence 12 mm homologuée', '/images/fer-12.jpg', 1, 7500.00, 8500.00, 30, NULL, TRUE),
('FER008', 'Fer à béton Ø 8 mm FeE500 (Barre 12m)', '6041001000049', 'Barre de fer tor pour chaînages et étriers', '/images/fer-8.jpg', 1, 3200.00, 3800.00, 50, NULL, TRUE),
('PVC110', 'Tuyau PVC Évacuation Ø 110 mm (4m)', '6042001000015', 'Tuyau PVC assainissement et eaux usées', '/images/pvc-110.jpg', 2, 4500.00, 5800.00, 20, NULL, TRUE),
('PVC063', 'Tuyau PVC Pression Ø 63 mm PN10 (6m)', '6042001000022', 'Tuyau PVC haute pression adduction eau potable', '/images/pvc-63.jpg', 2, 6000.00, 7500.00, 15, NULL, TRUE),
('ROB001', 'Robinet flotteur d''arrêt laiton 1/2"', '6042001000039', 'Robinet quart de tour laiton chromé robuste', '/images/robinet.jpg', 2, 2200.00, 3200.00, 25, NULL, TRUE),
('PEI001', 'Peinture Blanche Seigneurie Pantex 20L', '6044001000019', 'Peinture mate intérieure haute couvrance', '/images/peinture-pantex.jpg', 4, 32000.00, 39000.00, 10, '2027-06-30', TRUE),
('PEI002', 'Peinture Extérieure Façade SOCOPRIM 20L', '6044001000026', 'Peinture d''étanchéité anti-moisissure Casamance', '/images/peinture-facade.jpg', 4, 38000.00, 46000.00, 8, '2027-12-31', TRUE),
('CAB25', 'Câble électrique TH 2.5 mm² Rouge (Rouleau 100m)', '6043001000012', 'Fil cuivre rigide normalisé pour prises 16A', '/images/cable-25.jpg', 3, 16000.00, 21000.00, 12, NULL, TRUE),
('CAB15', 'Câble électrique TH 1.5 mm² Bleu (Rouleau 100m)', '6043001000029', 'Fil cuivre rigide pour éclairage', '/images/cable-15.jpg', 3, 11000.00, 15000.00, 15, NULL, TRUE),
('VIS001', 'Boîte de vis à bois 4x40 mm (Lot 500 pcs)', '6045001000016', 'Vis acier zingué tête fraisée pozidriv', '/images/vis-4x40.jpg', 5, 2500.00, 3800.00, 30, NULL, TRUE),
('CLO001', 'Sac de clous de charpente 100 mm (5 kg)', '6045001000023', 'Pointes acier pour toitures et charpentes bois', '/images/clous-100.jpg', 5, 4000.00, 5500.00, 20, NULL, TRUE);

-- 7. Insertion des Stocks par Dépôt
-- Répartition physique des produits dans les dépôts de Ziguinchor
INSERT INTO stocks (produit_id, depot_id, quantite_disponible) VALUES
(1, 1, 350), -- Ciment SOCOCIM dans Entrepôt Boutout
(1, 2, 80),  -- Ciment SOCOCIM dans Magasin Escale (Prêt pour la caisse)
(1, 3, 25),  -- Ciment SOCOCIM dans Boutique Tilène
(2, 1, 200), -- Ciment Dangote dans Boutout
(2, 2, 45),  -- Ciment Dangote dans Escale
(3, 1, 180), -- Fer 12 dans Boutout
(3, 2, 35),  -- Fer 12 dans Escale
(4, 1, 220), -- Fer 8 dans Boutout
(4, 2, 60),  -- Fer 8 dans Escale
(5, 1, 80),  -- PVC 110 dans Boutout
(5, 2, 30),  -- PVC 110 dans Escale
(6, 1, 60),  -- PVC 63 dans Boutout
(7, 2, 40),  -- Robinets dans Escale
(7, 3, 20),  -- Robinets dans Tilène
(8, 1, 25),  -- Peinture Pantex dans Boutout
(8, 2, 6),   -- Peinture Pantex dans Escale (Seuil alerte: 10 -> Alerte déclenchée !)
(9, 1, 15),  -- Peinture Façade dans Boutout
(10, 2, 25), -- Câble 2.5 dans Escale
(11, 2, 30), -- Câble 1.5 dans Escale
(12, 2, 50), -- Vis dans Escale
(13, 2, 40); -- Clous dans Escale

-- 8. Insertion d'Alertes Actives de Démonstration
INSERT INTO alertes (produit_id, depot_id, type_alerte, niveau_gravite, message, quantite_actuelle, seuil_reference, resolue) VALUES
(8, 2, 'STOCK_MINIMUM', 'URGENT', 'Stock critique au Magasin Escale : 6 pots restants (seuil minimal : 10). Réapprovisionnement urgent requis.', 6, 10, FALSE),
(1, 3, 'STOCK_MINIMUM', 'MOYEN', 'Stock faible à la Boutique Tilène : 25 sacs restants (seuil : 50). Prévoir transfert depuis Boutout.', 25, 50, FALSE);

-- 9. Insertion d'un Bon de Commande Fournisseur (en cours)
INSERT INTO bons_commande (numero_bc, fournisseur_id, statut, montant_total, depot_livraison_id, cree_par, date_emission, date_validation) VALUES
('BC-2026-0001', 1, 'VALIDE', 800000.00, 1, 2, CURRENT_TIMESTAMP - INTERVAL '2 days', CURRENT_TIMESTAMP - INTERVAL '1 day');

INSERT INTO lignes_commande (bon_commande_id, produit_id, quantite_commandee, quantite_recue, prix_unitaire) VALUES
(1, 1, 200, 0, 4000.00);

-- 10. Insertion d'un Bon de Commande déjà Reçu & Soldé avec Paiement Wave
INSERT INTO bons_commande (numero_bc, fournisseur_id, statut, montant_total, depot_livraison_id, cree_par, date_emission, date_validation, date_reception, date_solde) VALUES
('BC-2026-0002', 4, 'SOLDE', 480000.00, 2, 2, CURRENT_TIMESTAMP - INTERVAL '5 days', CURRENT_TIMESTAMP - INTERVAL '4 days', CURRENT_TIMESTAMP - INTERVAL '3 days', CURRENT_TIMESTAMP - INTERVAL '2 days');

INSERT INTO lignes_commande (bon_commande_id, produit_id, quantite_commandee, quantite_recue, prix_unitaire) VALUES
(2, 8, 15, 15, 32000.00);

INSERT INTO paiements (bon_commande_id, montant, methode_paiement, statut, reference_transaction, numero_telephone_debite, date_confirmation) VALUES
(2, 480000.00, 'WAVE_SANDBOX', 'PAYE', 'WAVE-SN-TX-98741258', '+221771234567', CURRENT_TIMESTAMP - INTERVAL '2 days');
