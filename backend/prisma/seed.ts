import { PrismaClient } from '@prisma/client';
import { Role, TypeDepot, TypeMouvement, StatutCommande, StatutPaiement, TypeAlerte } from '../src/types/enums';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Début du remplissage de la base de données StockPro Ziguinchor...');

  // 1. Clean existing records in correct order
  await prisma.historiqueAlerte.deleteMany();
  await prisma.alerte.deleteMany();
  await prisma.paiementWave.deleteMany();
  await prisma.ligneCommande.deleteMany();
  await prisma.bonCommande.deleteMany();
  await prisma.mouvement.deleteMany();
  await prisma.stockDepot.deleteMany();
  await prisma.produit.deleteMany();
  await prisma.sousFamille.deleteMany();
  await prisma.famille.deleteMany();
  await prisma.user.deleteMany();
  await prisma.depot.deleteMany();
  await prisma.fournisseur.deleteMany();

  console.log('🧹 Données précédentes purgées.');

  // 2. Création des dépôts
  const depotMagasin = await prisma.depot.create({
    data: {
      nom: 'Magasin Principal',
      type: TypeDepot.MAGASIN,
      localisation: 'Rue du Commerce, Ziguinchor',
    },
  });

  const depotEntrepot = await prisma.depot.create({
    data: {
      nom: 'Entrepôt Central',
      type: TypeDepot.ENTREPOT,
      localisation: 'Zone Industrielle de Lyndiane, Ziguinchor',
    },
  });

  console.log('🏬 2 Dépôts créés.');

  // 3. Création des utilisateurs
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const gestPasswordHash = await bcrypt.hash('Gest123!', 10);
  const vendPasswordHash = await bcrypt.hash('Vend123!', 10);

  const admin = await prisma.user.create({
    data: {
      nom: 'Mamadou Diop',
      email: 'admin@stockpro.sn',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      actif: true,
      depotId: depotMagasin.id,
    },
  });

  const gestionnaire = await prisma.user.create({
    data: {
      nom: 'Aïssatou Sané',
      email: 'gestionnaire@stockpro.sn',
      passwordHash: gestPasswordHash,
      role: Role.GESTIONNAIRE,
      actif: true,
      depotId: depotEntrepot.id,
    },
  });

  const vendeur = await prisma.user.create({
    data: {
      nom: 'Ousmane Sonko',
      email: 'vendeur@stockpro.sn',
      passwordHash: vendPasswordHash,
      role: Role.VENDEUR,
      actif: true,
      depotId: depotMagasin.id,
    },
  });

  console.log('👥 3 Utilisateurs créés (admin, gestionnaire, vendeur).');

  // 4. Fournisseurs
  const fDiallo = await prisma.fournisseur.create({
    data: {
      nom: 'Diallo Import-Export',
      contact: 'El Hadji Diallo',
      adresse: 'Boulevard 50m, Ziguinchor',
      email: 'contact@diallo-import.sn',
      telephone: '+221 77 555 12 34',
    },
  });

  const fSogerco = await prisma.fournisseur.create({
    data: {
      nom: 'SOGERCO Dakar',
      contact: 'Mariama Ba',
      adresse: 'Zone Portuaire, Dakar',
      email: 'commandes@sogerco.sn',
      telephone: '+221 33 822 45 67',
    },
  });

  const fPharmacie = await prisma.fournisseur.create({
    data: {
      nom: 'Pharmacie Centrale',
      contact: 'Dr. Cheikh Ndiaye',
      adresse: 'Place Bambaya, Ziguinchor',
      email: 'contact@pharmaciecentrale-zig.sn',
      telephone: '+221 33 991 22 11',
    },
  });

  console.log('🏭 3 Fournisseurs créés.');

  // 5. Familles & Sous-Familles
  const famAlim = await prisma.famille.create({
    data: {
      nom: 'Alimentation Générale',
      sousFamilles: {
        create: [
          { nom: 'Riz & Céréales' },
          { nom: 'Huiles & Condiments' },
          { nom: 'Épicerie Sucrée' },
        ],
      },
    },
    include: { sousFamilles: true },
  });

  const famLait = await prisma.famille.create({
    data: {
      nom: 'Produits Laitiers & Boissons',
      sousFamilles: {
        create: [
          { nom: 'Laits & Dérivés' },
          { nom: 'Jus & Eaux Minérales' },
        ],
      },
    },
    include: { sousFamilles: true },
  });

  const famHyg = await prisma.famille.create({
    data: {
      nom: 'Hygiène & Entretien',
      sousFamilles: {
        create: [
          { nom: 'Savons & Détergents' },
          { nom: 'Entretien ménager' },
        ],
      },
    },
    include: { sousFamilles: true },
  });

  const famQuin = await prisma.famille.create({
    data: {
      nom: 'Quincaillerie & Outillage',
      sousFamilles: {
        create: [
          { nom: 'Bâtiment & Peinture' },
          { nom: 'Électricité' },
        ],
      },
    },
    include: { sousFamilles: true },
  });

  const famPharma = await prisma.famille.create({
    data: {
      nom: 'Pharmacie & Parapharmacie',
      sousFamilles: {
        create: [
          { nom: 'Premiers Secours' },
          { nom: 'Compléments Alimentaires' },
        ],
      },
    },
    include: { sousFamilles: true },
  });

  console.log('📂 5 Familles et sous-familles créées.');

  // Helper mappings
  const sfRiz = famAlim.sousFamilles.find((s) => s.nom === 'Riz & Céréales')!.id;
  const sfHuile = famAlim.sousFamilles.find((s) => s.nom === 'Huiles & Condiments')!.id;
  const sfSucre = famAlim.sousFamilles.find((s) => s.nom === 'Épicerie Sucrée')!.id;
  const sfLait = famLait.sousFamilles.find((s) => s.nom === 'Laits & Dérivés')!.id;
  const sfBoisson = famLait.sousFamilles.find((s) => s.nom === 'Jus & Eaux Minérales')!.id;
  const sfSavon = famHyg.sousFamilles.find((s) => s.nom === 'Savons & Détergents')!.id;
  const sfEntretien = famHyg.sousFamilles.find((s) => s.nom === 'Entretien ménager')!.id;
  const sfBatiment = famQuin.sousFamilles.find((s) => s.nom === 'Bâtiment & Peinture')!.id;
  const sfElec = famQuin.sousFamilles.find((s) => s.nom === 'Électricité')!.id;
  const sfSecours = famPharma.sousFamilles.find((s) => s.nom === 'Premiers Secours')!.id;
  const sfComp = famPharma.sousFamilles.find((s) => s.nom === 'Compléments Alimentaires')!.id;

  // 6. 20 Produits réalistes avec prix en FCFA
  const produitsData = [
    {
      nom: 'Riz Brisé Parfumé 25kg (Dina)',
      description: 'Sac de riz brisé 100% parfumé origine Thaïlande',
      codeBarres: '6044000100011',
      prixAchat: 17500,
      prixVente: 19500,
      stockMin: 15,
      datePeremption: new Date('2028-12-31'),
      familleId: famAlim.id,
      sousFamilleId: sfRiz,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Riz Non Parfumé 50kg (Siam)',
      description: 'Riz blanc brisé ordinaire 50kg',
      codeBarres: '6044000100028',
      prixAchat: 21000,
      prixVente: 23500,
      stockMin: 20,
      datePeremption: new Date('2028-06-30'),
      familleId: famAlim.id,
      sousFamilleId: sfRiz,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Huile Végétale Dinor 5L',
      description: 'Bidon huile de palme raffinée enrichie en Vitamine A',
      codeBarres: '6044000100035',
      prixAchat: 5800,
      prixVente: 6800,
      stockMin: 25,
      datePeremption: new Date('2027-08-15'),
      familleId: famAlim.id,
      sousFamilleId: sfHuile,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Huile d\'Arachide Pure Niani 1L',
      description: 'Huile locale pressée au Sénégal',
      codeBarres: '6044000100042',
      prixAchat: 1400,
      prixVente: 1700,
      stockMin: 30,
      datePeremption: new Date('2027-01-20'),
      familleId: famAlim.id,
      sousFamilleId: sfHuile,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Sucre en Poudre CSS 1kg',
      description: 'Sucre blanc de canne Compagnie Sucrière Sénégalaise',
      codeBarres: '6044000100059',
      prixAchat: 600,
      prixVente: 700,
      stockMin: 50,
      datePeremption: new Date('2029-05-10'),
      familleId: famAlim.id,
      sousFamilleId: sfSucre,
      fournisseurId: fSogerco.id,
    },
    {
      nom: 'Lait en Poudre Bonnet Rouge 900g',
      description: 'Boîte de lait instantané enrichi',
      codeBarres: '6044000100066',
      prixAchat: 4600,
      prixVente: 5200,
      stockMin: 20,
      datePeremption: new Date('2026-12-15'),
      familleId: famLait.id,
      sousFamilleId: sfLait,
      fournisseurId: fSogerco.id,
    },
    {
      nom: 'Lait Concentré Sucré Nestlé 397g',
      description: 'Boîte conserve lait condensé',
      codeBarres: '6044000100073',
      prixAchat: 750,
      prixVente: 900,
      stockMin: 40,
      datePeremption: new Date('2027-04-10'),
      familleId: famLait.id,
      sousFamilleId: sfLait,
      fournisseurId: fSogerco.id,
    },
    {
      nom: 'Eau Minérale Kirène Pack 6x1.5L',
      description: 'Pack bouteilles d\'eau minérale naturelle',
      codeBarres: '6044000100080',
      prixAchat: 2200,
      prixVente: 2800,
      stockMin: 30,
      datePeremption: new Date('2027-09-30'),
      familleId: famLait.id,
      sousFamilleId: sfBoisson,
      fournisseurId: fSogerco.id,
    },
    {
      nom: 'Jus Présséa Mangue-Passion 1L',
      description: 'Brique de jus pur fruit local',
      codeBarres: '6044000100097',
      prixAchat: 850,
      prixVente: 1100,
      stockMin: 35,
      datePeremption: new Date('2026-11-20'), // Péremption proche
      familleId: famLait.id,
      sousFamilleId: sfBoisson,
      fournisseurId: fSogerco.id,
    },
    {
      nom: 'Savon Madar Citron 200g',
      description: 'Savon de ménage et corps antibactérien',
      codeBarres: '6044000100103',
      prixAchat: 250,
      prixVente: 350,
      stockMin: 60,
      datePeremption: null,
      familleId: famHyg.id,
      sousFamilleId: sfSavon,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Détergent OMO Multi-Actif 1kg',
      description: 'Poudre à laver le linge machine et main',
      codeBarres: '6044000100110',
      prixAchat: 1200,
      prixVente: 1500,
      stockMin: 25,
      datePeremption: null,
      familleId: famHyg.id,
      sousFamilleId: sfSavon,
      fournisseurId: fSogerco.id,
    },
    {
      nom: 'Eau de Javel La Croix 1L',
      description: 'Désinfectant et blanchissant puissant',
      codeBarres: '6044000100127',
      prixAchat: 650,
      prixVente: 850,
      stockMin: 30,
      datePeremption: new Date('2027-02-28'),
      familleId: famHyg.id,
      sousFamilleId: sfEntretien,
      fournisseurId: fSogerco.id,
    },
    {
      nom: 'Ciment SOCOCIM 50kg CPJ 35',
      description: 'Sac de ciment de construction standard',
      codeBarres: '6044000100134',
      prixAchat: 4100,
      prixVente: 4700,
      stockMin: 50,
      datePeremption: null,
      familleId: famQuin.id,
      sousFamilleId: sfBatiment,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Peinture Blanche Seigneurie Mat 15L',
      description: 'Seau de peinture acrylique émulsion',
      codeBarres: '6044000100141',
      prixAchat: 28000,
      prixVente: 34000,
      stockMin: 10,
      datePeremption: new Date('2028-05-01'),
      familleId: famQuin.id,
      sousFamilleId: sfBatiment,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Ampoule LED Philips 12W E27',
      description: 'Ampoule économique lumière blanche 6500K',
      codeBarres: '6044000100158',
      prixAchat: 1100,
      prixVente: 1600,
      stockMin: 40,
      datePeremption: null,
      familleId: famQuin.id,
      sousFamilleId: sfElec,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Rouleau Câble Électrique 1.5mm² 100m',
      description: 'Fil conducteur cuivre rouge pour installation intérieure',
      codeBarres: '6044000100165',
      prixAchat: 14000,
      prixVente: 17500,
      stockMin: 8,
      datePeremption: null,
      familleId: famQuin.id,
      sousFamilleId: sfElec,
      fournisseurId: fDiallo.id,
    },
    {
      nom: 'Gel Hydroalcoolique Sanyène 500ml',
      description: 'Flacon pompe désinfectant pour les mains',
      codeBarres: '6044000100172',
      prixAchat: 1500,
      prixVente: 2200,
      stockMin: 20,
      datePeremption: new Date('2026-11-05'), // Péremption proche
      familleId: famPharma.id,
      sousFamilleId: sfSecours,
      fournisseurId: fPharmacie.id,
    },
    {
      nom: 'Boîte Compresses Stériles 40x40 (x50)',
      description: 'Compresses de gaze pour pansements et plaies',
      codeBarres: '6044000100189',
      prixAchat: 2500,
      prixVente: 3500,
      stockMin: 15,
      datePeremption: new Date('2029-01-01'),
      familleId: famPharma.id,
      sousFamilleId: sfSecours,
      fournisseurId: fPharmacie.id,
    },
    {
      nom: 'Vitamine C 1000mg Upsa (Boîte de 20)',
      description: 'Comprimés effervescents énergie et défenses',
      codeBarres: '6044000100196',
      prixAchat: 1800,
      prixVente: 2500,
      stockMin: 25,
      datePeremption: new Date('2027-10-31'),
      familleId: famPharma.id,
      sousFamilleId: sfComp,
      fournisseurId: fPharmacie.id,
    },
    {
      nom: 'Sérum Physiologique Gilbert 40x5ml',
      description: 'Doses stériles d\'eau saline pour lavage oculaire et nasal',
      codeBarres: '6044000100202',
      prixAchat: 3200,
      prixVente: 4200,
      stockMin: 12,
      datePeremption: new Date('2028-04-15'),
      familleId: famPharma.id,
      sousFamilleId: sfSecours,
      fournisseurId: fPharmacie.id,
    },
  ];

  const createdProduits = [];
  for (const p of produitsData) {
    const prod = await prisma.produit.create({ data: p });
    createdProduits.push(prod);
  }

  console.log(`📦 ${createdProduits.length} Produits créés.`);

  // 7. Stock dans les 2 dépôts
  for (let i = 0; i < createdProduits.length; i++) {
    const prod = createdProduits[i];
    // Vary quantities to have realistic levels (some below stockMin)
    const qteMagasin = i === 0 ? 3 : i === 8 ? 2 : 10 + (i * 7) % 50;
    const qteEntrepot = i === 0 ? 4 : 20 + (i * 11) % 80;

    await prisma.stockDepot.create({
      data: {
        produitId: prod.id,
        depotId: depotMagasin.id,
        quantite: qteMagasin,
      },
    });

    await prisma.stockDepot.create({
      data: {
        produitId: prod.id,
        depotId: depotEntrepot.id,
        quantite: qteEntrepot,
      },
    });
  }

  console.log('📊 Stocks initialisés pour tous les produits dans les 2 dépôts.');

  // 8. 5 Bons de Commande dans différents statuts
  const bc1 = await prisma.bonCommande.create({
    data: {
      reference: 'BC-2026-001',
      fournisseurId: fDiallo.id,
      statut: StatutCommande.SOLDE,
      dateCommande: new Date('2026-09-01'),
      dateLivraison: new Date('2026-09-05'),
      montantTotal: 1750000,
      notes: 'Commande mensuelle de riz et huile',
      lignes: {
        create: [
          { produitId: createdProduits[0].id, quantite: 50, prixUnitaire: 17500, sousTotal: 875000 },
          { produitId: createdProduits[2].id, quantite: 150, prixUnitaire: 5800, sousTotal: 870000 },
        ],
      },
      paiement: {
        create: {
          montant: 1750000,
          statut: StatutPaiement.PAYE,
          waveRef: 'WAVE-BC001-PAYED',
          telephone: '+221775551234',
        },
      },
    },
  });

  const bc2 = await prisma.bonCommande.create({
    data: {
      reference: 'BC-2026-002',
      fournisseurId: fSogerco.id,
      statut: StatutCommande.RECU,
      dateCommande: new Date('2026-09-15'),
      dateLivraison: new Date('2026-09-20'),
      montantTotal: 690000,
      notes: 'Réception conforme à l\'entrepôt',
      lignes: {
        create: [
          { produitId: createdProduits[5].id, quantite: 100, prixUnitaire: 4600, sousTotal: 460000 },
          { produitId: createdProduits[7].id, quantite: 100, prixUnitaire: 2300, sousTotal: 230000 },
        ],
      },
      paiement: {
        create: {
          montant: 690000,
          statut: StatutPaiement.EN_ATTENTE,
          waveRef: 'WAVE-BC002-PENDING',
          telephone: '+221338224567',
        },
      },
    },
  });

  const bc3 = await prisma.bonCommande.create({
    data: {
      reference: 'BC-2026-003',
      fournisseurId: fPharmacie.id,
      statut: StatutCommande.VALIDE,
      dateCommande: new Date('2026-10-01'),
      dateLivraison: new Date('2026-10-25'),
      montantTotal: 147500,
      notes: 'Matériel médical urgent',
      lignes: {
        create: [
          { produitId: createdProduits[16].id, quantite: 35, prixUnitaire: 1500, sousTotal: 52500 },
          { produitId: createdProduits[17].id, quantite: 20, prixUnitaire: 2500, sousTotal: 50000 },
          { produitId: createdProduits[18].id, quantite: 25, prixUnitaire: 1800, sousTotal: 45000 },
        ],
      },
    },
  });

  const bc4 = await prisma.bonCommande.create({
    data: {
      reference: 'BC-2026-004',
      fournisseurId: fDiallo.id,
      statut: StatutCommande.BROUILLON,
      dateCommande: new Date('2026-10-10'),
      montantTotal: 820000,
      notes: 'Devis en cours de négociation',
      lignes: {
        create: [
          { produitId: createdProduits[12].id, quantite: 200, prixUnitaire: 4100, sousTotal: 820000 },
        ],
      },
    },
  });

  const bc5 = await prisma.bonCommande.create({
    data: {
      reference: 'BC-2026-005',
      fournisseurId: fSogerco.id,
      statut: StatutCommande.BROUILLON,
      dateCommande: new Date('2026-10-12'),
      montantTotal: 180000,
      notes: 'Commande hebdomadaire lait concentré et sucre',
      lignes: {
        create: [
          { produitId: createdProduits[4].id, quantite: 100, prixUnitaire: 600, sousTotal: 60000 },
          { produitId: createdProduits[6].id, quantite: 160, prixUnitaire: 750, sousTotal: 120000 },
        ],
      },
    },
  });

  console.log('📝 5 Bons de commande créés avec différents statuts.');

  // 9. 30+ Mouvements réalistes
  const mouvementsData = [
    // Entrées initiales
    { produitId: createdProduits[0].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 50, motif: 'Livraison BC-2026-001', userId: admin.id, createdAt: new Date('2026-09-05T09:00:00Z') },
    { produitId: createdProduits[2].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 150, motif: 'Livraison BC-2026-001', userId: admin.id, createdAt: new Date('2026-09-05T09:30:00Z') },
    { produitId: createdProduits[5].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 100, motif: 'Livraison BC-2026-002', userId: gestionnaire.id, createdAt: new Date('2026-09-20T10:00:00Z') },
    { produitId: createdProduits[7].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 100, motif: 'Livraison BC-2026-002', userId: gestionnaire.id, createdAt: new Date('2026-09-20T10:15:00Z') },
    { produitId: createdProduits[1].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 40, motif: 'Réception stock initial', userId: gestionnaire.id, createdAt: new Date('2026-09-01T08:00:00Z') },
    { produitId: createdProduits[3].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 60, motif: 'Réception stock initial', userId: gestionnaire.id, createdAt: new Date('2026-09-01T08:30:00Z') },
    { produitId: createdProduits[4].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 100, motif: 'Réception stock initial', userId: gestionnaire.id, createdAt: new Date('2026-09-01T09:00:00Z') },
    { produitId: createdProduits[9].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 120, motif: 'Réception savonnerie', userId: gestionnaire.id, createdAt: new Date('2026-09-02T10:00:00Z') },
    { produitId: createdProduits[10].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 80, motif: 'Arrivage OMO', userId: gestionnaire.id, createdAt: new Date('2026-09-02T11:00:00Z') },
    { produitId: createdProduits[12].id, depotId: depotEntrepot.id, type: TypeMouvement.ENTREE, quantite: 150, motif: 'Camion SOCOCIM', userId: admin.id, createdAt: new Date('2026-09-03T14:00:00Z') },

    // Transferts Entrepôt -> Magasin
    { produitId: createdProduits[0].id, depotId: depotEntrepot.id, type: TypeMouvement.TRANSFERT, quantite: 20, motif: 'Transfert vers Magasin Principal', userId: gestionnaire.id, createdAt: new Date('2026-09-06T11:00:00Z') },
    { produitId: createdProduits[0].id, depotId: depotMagasin.id, type: TypeMouvement.TRANSFERT, quantite: 20, motif: 'Transfert depuis Entrepôt Central', userId: vendeur.id, createdAt: new Date('2026-09-06T11:30:00Z') },
    { produitId: createdProduits[2].id, depotId: depotEntrepot.id, type: TypeMouvement.TRANSFERT, quantite: 40, motif: 'Transfert vers Magasin Principal', userId: gestionnaire.id, createdAt: new Date('2026-09-06T12:00:00Z') },
    { produitId: createdProduits[2].id, depotId: depotMagasin.id, type: TypeMouvement.TRANSFERT, quantite: 40, motif: 'Transfert depuis Entrepôt Central', userId: vendeur.id, createdAt: new Date('2026-09-06T12:30:00Z') },
    { produitId: createdProduits[5].id, depotId: depotEntrepot.id, type: TypeMouvement.TRANSFERT, quantite: 25, motif: 'Transfert vers Magasin Principal', userId: gestionnaire.id, createdAt: new Date('2026-09-21T09:00:00Z') },
    { produitId: createdProduits[5].id, depotId: depotMagasin.id, type: TypeMouvement.TRANSFERT, quantite: 25, motif: 'Transfert depuis Entrepôt Central', userId: vendeur.id, createdAt: new Date('2026-09-21T09:20:00Z') },

    // Sorties / Ventes en Magasin
    { produitId: createdProduits[0].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 5, motif: 'Vente client comptoir Facture #1001', userId: vendeur.id, createdAt: new Date('2026-09-07T10:00:00Z') },
    { produitId: createdProduits[2].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 8, motif: 'Vente client restaurant Facture #1002', userId: vendeur.id, createdAt: new Date('2026-09-07T11:30:00Z') },
    { produitId: createdProduits[3].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 4, motif: 'Vente détail', userId: vendeur.id, createdAt: new Date('2026-09-08T15:00:00Z') },
    { produitId: createdProduits[4].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 12, motif: 'Vente gros demi-sac', userId: vendeur.id, createdAt: new Date('2026-09-09T16:00:00Z') },
    { produitId: createdProduits[5].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 6, motif: 'Vente client boutique', userId: vendeur.id, createdAt: new Date('2026-09-22T10:00:00Z') },
    { produitId: createdProduits[7].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 15, motif: 'Vente événementielle', userId: vendeur.id, createdAt: new Date('2026-09-23T14:30:00Z') },
    { produitId: createdProduits[9].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 20, motif: 'Vente pack Madar', userId: vendeur.id, createdAt: new Date('2026-09-25T11:00:00Z') },
    { produitId: createdProduits[10].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 10, motif: 'Vente détergent', userId: vendeur.id, createdAt: new Date('2026-09-26T16:20:00Z') },
    { produitId: createdProduits[12].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 30, motif: 'Vente chantier Boucotte', userId: vendeur.id, createdAt: new Date('2026-09-28T09:15:00Z') },
    { produitId: createdProduits[14].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 8, motif: 'Vente électricité', userId: vendeur.id, createdAt: new Date('2026-10-02T17:00:00Z') },
    { produitId: createdProduits[16].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 5, motif: 'Vente pharmacie', userId: vendeur.id, createdAt: new Date('2026-10-05T12:00:00Z') },
    { produitId: createdProduits[18].id, depotId: depotMagasin.id, type: TypeMouvement.SORTIE, quantite: 10, motif: 'Vente Vitamine C', userId: vendeur.id, createdAt: new Date('2026-10-08T11:00:00Z') },

    // Ajustements d'inventaire
    { produitId: createdProduits[8].id, depotId: depotMagasin.id, type: TypeMouvement.AJUSTEMENT, quantite: 2, motif: 'Casse d\'une bouteille de jus lors du déchargement', userId: gestionnaire.id, createdAt: new Date('2026-10-09T14:00:00Z') },
    { produitId: createdProduits[11].id, depotId: depotEntrepot.id, type: TypeMouvement.AJUSTEMENT, quantite: 1, motif: 'Bouteille d\'eau de javel fuyante écartée', userId: gestionnaire.id, createdAt: new Date('2026-10-10T16:00:00Z') },
    { produitId: createdProduits[1].id, depotId: depotMagasin.id, type: TypeMouvement.AJUSTEMENT, quantite: 3, motif: 'Régularisation inventaire physique fin septembre', userId: admin.id, createdAt: new Date('2026-09-30T18:00:00Z') },
    { produitId: createdProduits[13].id, depotId: depotEntrepot.id, type: TypeMouvement.AJUSTEMENT, quantite: 1, motif: 'Pot de peinture endommagé', userId: admin.id, createdAt: new Date('2026-10-11T10:00:00Z') },
  ];

  for (const mvt of mouvementsData) {
    await prisma.mouvement.create({ data: mvt });
  }

  console.log(`📋 ${mouvementsData.length} Mouvements de stock enregistrés.`);

  // 10. Alertes & Historique
  const alerte1 = await prisma.alerte.create({
    data: {
      produitId: createdProduits[0].id, // Riz Dina
      type: TypeAlerte.STOCK_MIN,
      seuil: 15,
      active: true,
      notifEmail: true,
      notifSMS: true,
      lastTriggered: new Date('2026-10-15T08:00:00Z'),
      historique: {
        create: [
          {
            message: 'Alerte Stock Critique : Le stock total de "Riz Brisé Parfumé 25kg (Dina)" est à 7 (seuil: 15).',
            channels: 'EMAIL,SMS',
            sentAt: new Date('2026-10-15T08:00:00Z'),
          },
        ],
      },
    },
  });

  const alerte2 = await prisma.alerte.create({
    data: {
      produitId: createdProduits[8].id, // Jus Pressea (expire bientôt)
      type: TypeAlerte.PEREMPTION,
      joursAvant: 45,
      active: true,
      notifEmail: true,
      notifSMS: false,
      lastTriggered: new Date('2026-10-14T09:00:00Z'),
      historique: {
        create: [
          {
            message: 'Alerte Péremption : Le produit "Jus Présséa Mangue-Passion 1L" expire le 20/11/2026.',
            channels: 'EMAIL',
            sentAt: new Date('2026-10-14T09:00:00Z'),
          },
        ],
      },
    },
  });

  const alerte3 = await prisma.alerte.create({
    data: {
      produitId: createdProduits[16].id, // Gel hydroalcoolique (expire bientôt)
      type: TypeAlerte.PEREMPTION,
      joursAvant: 30,
      active: true,
      notifEmail: true,
      notifSMS: true,
    },
  });

  const alerte4 = await prisma.alerte.create({
    data: {
      produitId: createdProduits[15].id, // Rouleau Câble
      type: TypeAlerte.STOCK_MIN,
      seuil: 8,
      active: true,
      notifEmail: true,
      notifSMS: false,
    },
  });

  console.log('🔔 4 Alertes configurées avec historique.');

  console.log('✅ Seed StockPro Ziguinchor terminé avec succès !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
