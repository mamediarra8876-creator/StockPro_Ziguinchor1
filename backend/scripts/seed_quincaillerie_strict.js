const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- REINITIALISATION COMPLETE : 100% QUINCAILLERIE ZIGUINCHOR ---');

  // 1. Nettoyage complet
  await prisma.paiementWave.deleteMany().catch(() => {});
  await prisma.historiqueAlerte.deleteMany().catch(() => {});
  await prisma.alerte.deleteMany().catch(() => {});
  await prisma.achatUtilisateur.deleteMany().catch(() => {});
  await prisma.ligneCommande.deleteMany().catch(() => {});
  await prisma.bonCommande.deleteMany().catch(() => {});
  await prisma.mouvement.deleteMany().catch(() => {});
  await prisma.stockDepot.deleteMany().catch(() => {});
  await prisma.produit.deleteMany().catch(() => {});
  await prisma.sousFamille.deleteMany().catch(() => {});
  await prisma.famille.deleteMany().catch(() => {});
  await prisma.fournisseur.deleteMany().catch(() => {});
  await prisma.user.deleteMany().catch(() => {});
  await prisma.depot.deleteMany().catch(() => {});

  console.log('Base nettoyée.');

  // 2. Création des 3 Dépôts Physiques à Ziguinchor
  const depotEscale = await prisma.depot.create({
    data: {
      nom: 'Magasin Principal Escale',
      type: 'MAGASIN',
      localisation: 'Rue du Commerce, Quartier Escale, Ziguinchor (Ventes comptoir)',
    },
  });

  const depotBoutout = await prisma.depot.create({
    data: {
      nom: 'Entrepôt Central Boutout',
      type: 'ENTREPOT',
      localisation: 'Zone Industrielle de Boutout, Ziguinchor (Stockage lourd)',
    },
  });

  const depotTilene = await prisma.depot.create({
    data: {
      nom: 'Deuxième Magasin Marché Tilène',
      type: 'BOUTIQUE',
      localisation: 'Marché Tilène, Ziguinchor (Point de distribution)',
    },
  });

  console.log('3 Dépôts créés.');

  // 3. Création des 3 Utilisateurs (Strictement les 3 rôles du cahier des charges)
  const passwordHash = await bcrypt.hash('StockPro123!', 10);
  const adminHash = await bcrypt.hash('Admin123!', 10);
  const gestHash = await bcrypt.hash('Gestionnaire123!', 10);
  const vendHash = await bcrypt.hash('Vendeur123!', 10);

  const admin = await prisma.user.create({
    data: {
      prenom: 'Mamadou',
      nom: 'Diop',
      email: 'admin@stockpro.sn',
      passwordHash: adminHash,
      role: 'ADMIN',
      telephone: '+221 77 123 45 67',
      actif: true,
      depotId: depotEscale.id,
    },
  });

  const gestionnaire = await prisma.user.create({
    data: {
      prenom: 'Fatou',
      nom: 'Sow',
      email: 'gestionnaire@stockpro.sn',
      passwordHash: gestHash,
      role: 'GESTIONNAIRE',
      telephone: '+221 78 234 56 78',
      actif: true,
      depotId: depotBoutout.id,
    },
  });

  const vendeur = await prisma.user.create({
    data: {
      prenom: 'Ousmane',
      nom: 'Fall',
      email: 'vendeur@stockpro.sn',
      passwordHash: vendHash,
      role: 'VENDEUR',
      telephone: '+221 76 345 67 89',
      actif: true,
      depotId: depotEscale.id,
    },
  });

  console.log('3 Rôles créés (Admin, Gestionnaire, Vendeur).');

  // 4. Création des Fournisseurs de Quincaillerie
  const fSococim = await prisma.fournisseur.create({
    data: {
      nom: 'SOCOCIM Industries Sénégal',
      contact: 'Amadou Bâ (Direction Commerciale)',
      telephone: '+221 33 839 88 88',
      email: 'commandes@sococim.sn',
      adresse: 'Rufisque / Agence Dépôt Boutout Ziguinchor',
    },
  });

  const fDangote = await prisma.fournisseur.create({
    data: {
      nom: 'Dangote Cement Senegal',
      contact: 'Ibrahima Cissé (Grands Comptes)',
      telephone: '+221 33 869 30 30',
      email: 'ventes@dangote.sn',
      adresse: 'Dakar / Dépôt Régional Sud Ziguinchor',
    },
  });

  const fCmc = await prisma.fournisseur.create({
    data: {
      nom: 'Comptoir Métallurgique Casamançais (CMC)',
      contact: 'Cheikh Ndiaye',
      telephone: '+221 33 991 12 34',
      email: 'contact@cmc-ziguinchor.sn',
      adresse: 'Zone Industrielle, Quartier Boucotte, Ziguinchor',
    },
  });

  const fSeigneurie = await prisma.fournisseur.create({
    data: {
      nom: 'Seigneurie Peintures Sénégal',
      contact: 'Aïssatou Diallo',
      telephone: '+221 33 832 40 40',
      email: 'distrib@seigneurie.sn',
      adresse: 'Dakar / Distribution Casamance',
    },
  });

  const fAfricaPvc = await prisma.fournisseur.create({
    data: {
      nom: 'Africaine de Plomberie et Tubes PVC',
      contact: 'Moussa Sané',
      telephone: '+221 77 555 44 33',
      email: 'pvc.senegal@orange.sn',
      adresse: 'Quartier Escale, Ziguinchor',
    },
  });

  // 5. Familles et Sous-familles 100% Quincaillerie
  const famMateriaux = await prisma.famille.create({ data: { nom: 'Matériaux de Construction' } });
  const sfCiment = await prisma.sousFamille.create({ data: { nom: 'Ciment & Liants', familleId: famMateriaux.id } });
  const sfFer = await prisma.sousFamille.create({ data: { nom: 'Fer à Béton & Armatures', familleId: famMateriaux.id } });
  const sfGranulat = await prisma.sousFamille.create({ data: { nom: 'Sable, Gravier & Agglos', familleId: famMateriaux.id } });

  const famPlomberie = await prisma.famille.create({ data: { nom: 'Plomberie & Sanitaire' } });
  const sfTuyaux = await prisma.sousFamille.create({ data: { nom: 'Tuyauterie PVC & Raccords', familleId: famPlomberie.id } });
  const sfRobinet = await prisma.sousFamille.create({ data: { nom: 'Robinetterie & Vannes', familleId: famPlomberie.id } });

  const famElectricite = await prisma.famille.create({ data: { nom: 'Électricité & Câblage' } });
  const sfCables = await prisma.sousFamille.create({ data: { nom: 'Câbles Cuivre & Gaines', familleId: famElectricite.id } });
  const sfAppareillage = await prisma.sousFamille.create({ data: { nom: 'Disjoncteurs & Prises', familleId: famElectricite.id } });

  const famPeinture = await prisma.famille.create({ data: { nom: 'Peinture & Étanchéité' } });
  const sfPeintInt = await prisma.sousFamille.create({ data: { nom: 'Peinture Intérieure', familleId: famPeinture.id } });
  const sfPeintExt = await prisma.sousFamille.create({ data: { nom: 'Peinture Façade & Résines', familleId: famPeinture.id } });

  const famQuincaillerie = await prisma.famille.create({ data: { nom: 'Quincaillerie & Outillage' } });
  const sfVisserie = await prisma.sousFamille.create({ data: { nom: 'Vis, Clous & Boulons', familleId: famQuincaillerie.id } });
  const sfSecurite = await prisma.sousFamille.create({ data: { nom: 'Serrures, Cadenas & Charnières', familleId: famQuincaillerie.id } });
  const sfOutillage = await prisma.sousFamille.create({ data: { nom: 'Outillage BTP & Brouettes', familleId: famQuincaillerie.id } });

  // 6. Produits 100% Quincaillerie avec Codes-barres EAN-13 (Préfixe 604 Sénégal)
  const produits = [
    {
      nom: 'Ciment SOCOCIM 50kg CPJ 45',
      codeBarres: '6041001000018',
      description: 'Sac de ciment haute résistance certifié pour fondations, dalles et béton armé.',
      prixAchat: 4000,
      prixVente: 4500,
      stockMin: 50,
      familleId: famMateriaux.id,
      sousFamilleId: sfCiment.id,
      fournisseurId: fSococim.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 350 },
        { depotId: depotEscale.id, quantite: 80 },
        { depotId: depotTilene.id, quantite: 25 },
      ],
    },
    {
      nom: 'Ciment Dangote 50kg Falcon 42.5',
      codeBarres: '6041001000025',
      description: 'Ciment Portland composé de qualité supérieure pour travaux de maçonnerie.',
      prixAchat: 3900,
      prixVente: 4400,
      stockMin: 40,
      familleId: famMateriaux.id,
      sousFamilleId: sfCiment.id,
      fournisseurId: fDangote.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 200 },
        { depotId: depotEscale.id, quantite: 45 },
      ],
    },
    {
      nom: 'Fer à béton Ø 12 mm FeE500 (Barre 12m)',
      codeBarres: '6041001000032',
      description: 'Barre de fer haute adhérence crantée pour poteaux, poutres et linteaux BTP.',
      prixAchat: 7500,
      prixVente: 8500,
      stockMin: 30,
      familleId: famMateriaux.id,
      sousFamilleId: sfFer.id,
      fournisseurId: fCmc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 180 },
        { depotId: depotEscale.id, quantite: 35 },
      ],
    },
    {
      nom: 'Fer à béton Ø 8 mm FeE500 (Barre 12m)',
      codeBarres: '6041001000049',
      description: 'Barre de fer tor pour étriers de chaînage et radiers.',
      prixAchat: 3200,
      prixVente: 3800,
      stockMin: 50,
      familleId: famMateriaux.id,
      sousFamilleId: sfFer.id,
      fournisseurId: fCmc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 220 },
        { depotId: depotEscale.id, quantite: 60 },
      ],
    },
    {
      nom: 'Tuyau PVC Évacuation Ø 110 mm (4m)',
      codeBarres: '6042001000015',
      description: 'Tube PVC assainissement et eaux usées résistant aux chocs et UV.',
      prixAchat: 4500,
      prixVente: 5800,
      stockMin: 20,
      familleId: famPlomberie.id,
      sousFamilleId: sfTuyaux.id,
      fournisseurId: fAfricaPvc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 90 },
        { depotId: depotEscale.id, quantite: 30 },
      ],
    },
    {
      nom: 'Tuyau PVC Pression Ø 63 mm PN10 (6m)',
      codeBarres: '6042001000022',
      description: 'Tuyau PVC pression pour alimentation eau potable et motopompes.',
      prixAchat: 6000,
      prixVente: 7500,
      stockMin: 15,
      familleId: famPlomberie.id,
      sousFamilleId: sfTuyaux.id,
      fournisseurId: fAfricaPvc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 60 },
        { depotId: depotEscale.id, quantite: 20 },
      ],
    },
    {
      nom: 'Robinet flotteur d’arrêt laiton chromé 1/2"',
      codeBarres: '6042001000039',
      description: 'Vanne quart de tour étanche pour canalisations et réservoirs d’eau.',
      prixAchat: 2200,
      prixVente: 3200,
      stockMin: 25,
      familleId: famPlomberie.id,
      sousFamilleId: sfRobinet.id,
      fournisseurId: fAfricaPvc.id,
      stocks: [
        { depotId: depotEscale.id, quantite: 40 },
        { depotId: depotTilene.id, quantite: 20 },
      ],
    },
    {
      nom: 'Peinture Blanche Seigneurie Pantex 20L',
      codeBarres: '6044001000019',
      description: 'Peinture mate intérieure haute opacité et séchage rapide.',
      prixAchat: 32000,
      prixVente: 39000,
      stockMin: 10,
      datePeremption: new Date('2026-12-15'), // Date de péremption proche pour tester l'alerte J-30 !
      familleId: famPeinture.id,
      sousFamilleId: sfPeintInt.id,
      fournisseurId: fSeigneurie.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 25 },
        { depotId: depotEscale.id, quantite: 6 }, // 6 pots restants < seuil 10 -> Alerte stock critique !
      ],
    },
    {
      nom: 'Peinture Extérieure Façade SOCOPRIM 20L',
      codeBarres: '6044001000026',
      description: 'Revêtement d’imperméabilisation anti-moisissures spécial climat Casamance.',
      prixAchat: 38000,
      prixVente: 46000,
      stockMin: 8,
      datePeremption: new Date('2027-10-31'),
      familleId: famPeinture.id,
      sousFamilleId: sfPeintExt.id,
      fournisseurId: fSeigneurie.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 18 },
        { depotId: depotEscale.id, quantite: 9 },
      ],
    },
    {
      nom: 'Câble électrique TH 2.5 mm² Rouge (Rouleau 100m)',
      codeBarres: '6043001000012',
      description: 'Fil cuivre rigide H07V-U pour circuits de prises de courant 16A/20A.',
      prixAchat: 16000,
      prixVente: 21000,
      stockMin: 12,
      familleId: famElectricite.id,
      sousFamilleId: sfCables.id,
      fournisseurId: fCmc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 30 },
        { depotId: depotEscale.id, quantite: 22 },
      ],
    },
    {
      nom: 'Câble électrique TH 1.5 mm² Bleu (Rouleau 100m)',
      codeBarres: '6043001000029',
      description: 'Fil cuivre rigide H07V-U pour circuits d’éclairage domestique.',
      prixAchat: 11000,
      prixVente: 15000,
      stockMin: 15,
      familleId: famElectricite.id,
      sousFamilleId: sfCables.id,
      fournisseurId: fCmc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 25 },
        { depotId: depotEscale.id, quantite: 28 },
      ],
    },
    {
      nom: 'Boîte de vis à bois 4x40 mm zinguées (Lot 500 pcs)',
      codeBarres: '6045001000016',
      description: 'Vis acier trempé tête fraisée empreinte pozidriv pour charpente et menuiserie.',
      prixAchat: 2500,
      prixVente: 3800,
      stockMin: 30,
      familleId: famQuincaillerie.id,
      sousFamilleId: sfVisserie.id,
      fournisseurId: fCmc.id,
      stocks: [
        { depotId: depotEscale.id, quantite: 45 },
        { depotId: depotTilene.id, quantite: 30 },
      ],
    },
    {
      nom: 'Sac de clous de charpente 100 mm (5 kg)',
      codeBarres: '6045001000023',
      description: 'Pointes acier forgé pour assemblages poutres, voliges et chevrons toitures.',
      prixAchat: 4000,
      prixVente: 5500,
      stockMin: 20,
      familleId: famQuincaillerie.id,
      sousFamilleId: sfVisserie.id,
      fournisseurId: fCmc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 40 },
        { depotId: depotEscale.id, quantite: 35 },
      ],
    },
    {
      nom: 'Brouette Bâtiment Renforcée Cuve 90L Roue Gonflable',
      codeBarres: '6045001000030',
      description: 'Châssis tubulaire soudé robuste avec patins d’usure pour chantiers de construction.',
      prixAchat: 22000,
      prixVente: 28000,
      stockMin: 10,
      familleId: famQuincaillerie.id,
      sousFamilleId: sfOutillage.id,
      fournisseurId: fCmc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 20 },
        { depotId: depotEscale.id, quantite: 8 },
      ],
    },
    {
      nom: 'Tôle ondulée galvanisée 3m x 0.8m (Épaisseur 0.25mm)',
      codeBarres: '6041001000056',
      description: 'Tôle toiture anti-corrosion pour couvertures résidentielles et hangars.',
      prixAchat: 5500,
      prixVente: 6900,
      stockMin: 50,
      familleId: famMateriaux.id,
      sousFamilleId: sfFer.id,
      fournisseurId: fCmc.id,
      stocks: [
        { depotId: depotBoutout.id, quantite: 150 },
        { depotId: depotTilene.id, quantite: 40 },
      ],
    },
  ];

  for (const p of produits) {
    const { stocks, ...data } = p;
    const produitCree = await prisma.produit.create({ data });

    for (const s of stocks) {
      await prisma.stockDepot.create({
        data: {
          produitId: produitCree.id,
          depotId: s.depotId,
          quantite: s.quantite,
        },
      });
    }
  }

  console.log('15 Produits 100% quincaillerie et stocks multi-dépôts créés.');

  // 7. Bons de Commande avec les 4 états et simulation Wave
  const pCiment = await prisma.produit.findFirst({ where: { codeBarres: '6041001000018' } });
  const pPeinture = await prisma.produit.findFirst({ where: { codeBarres: '6044001000019' } });

  // Bon 1 : Validé
  const bc1 = await prisma.bonCommande.create({
    data: {
      reference: 'BC-2026-0001',
      fournisseurId: fSococim.id,
      statut: 'VALIDE',
      montantTotal: 800000,
      notes: 'Commande réapprovisionnement Ciment SOCOCIM 200 sacs',
      lignes: {
        create: [
          {
            produitId: pCiment.id,
            quantite: 200,
            prixUnitaire: 4000,
            sousTotal: 800000,
          },
        ],
      },
    },
  });

  // Bon 2 : Soldé avec paiement Wave
  const bc2 = await prisma.bonCommande.create({
    data: {
      reference: 'BC-2026-0002',
      fournisseurId: fSeigneurie.id,
      statut: 'SOLDE',
      montantTotal: 480000,
      notes: 'Règlement fournisseur effectué via Wave Sandbox (+221771234567)',
      lignes: {
        create: [
          {
            produitId: pPeinture.id,
            quantite: 15,
            prixUnitaire: 32000,
            sousTotal: 480000,
          },
        ],
      },
    },
  });

  // 8. Mouvements de stock initiaux traçables
  await prisma.mouvement.create({
    data: {
      produitId: pCiment.id,
      depotId: depotEscale.id,
      userId: vendeur.id,
      type: 'SORTIE',
      quantite: 10,
      motif: 'Vente caisse comptoir (Reçu REC-2026-0012)',
      referenceDoc: 'REC-2026-0012',
    },
  });

  await prisma.mouvement.create({
    data: {
      produitId: pCiment.id,
      depotId: depotBoutout.id,
      userId: gestionnaire.id,
      type: 'TRANSFERT',
      quantite: 30,
      motif: 'Transfert de Boutout vers Magasin Escale pour éviter la rupture',
      referenceDoc: 'TRF-2026-0001',
    },
  });

  // 9. Alertes automatiques
  await prisma.alerte.create({
    data: {
      produitId: pPeinture.id,
      type: 'STOCK_BAS',
      seuil: 10,
      active: true,
      notifEmail: true,
      notifSMS: true,
    },
  });

  console.log('--- REINITIALISATION TERMINEE AVEC SUCCES : 100% QUINCAILLERIE ! ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
