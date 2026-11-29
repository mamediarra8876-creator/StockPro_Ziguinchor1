const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding fournisseur account and user purchases...');

  // 1. Fournisseurs existants ou créés
  let fDiallo = await prisma.fournisseur.findFirst({ where: { nom: { contains: 'Diallo' } } });
  if (!fDiallo) {
    fDiallo = await prisma.fournisseur.create({
      data: {
        nom: 'Diallo Import-Export & Matériaux',
        contact: 'El Hadji Diallo',
        telephone: '+221 77 555 12 34',
        email: 'fournisseur@stockpro.sn',
        adresse: 'Boulevard 50m, Ziguinchor',
      },
    });
  }

  let fSogerco = await prisma.fournisseur.findFirst({ where: { nom: { contains: 'SOGERCO' } } });
  if (!fSogerco) {
    fSogerco = await prisma.fournisseur.create({
      data: {
        nom: 'SOGERCO Quincaillerie & Gros Œuvre',
        contact: 'Mariama Bâ',
        telephone: '+221 33 822 45 67',
        email: 'commandes@sogerco.sn',
        adresse: 'Zone Portuaire, Dakar',
      },
    });
  }

  // 2. Création ou mise à jour du compte Fournisseur
  const passFournisseur = await bcrypt.hash('Fournisseur123!', 10);
  const userFournisseur = await prisma.user.upsert({
    where: { email: 'fournisseur@stockpro.sn' },
    update: {
      nom: 'Diallo',
      prenom: 'El Hadji',
      telephone: '+221 77 555 12 34',
      role: 'FOURNISSEUR',
      fournisseurId: fDiallo.id,
      actif: true,
      passwordHash: passFournisseur,
    },
    create: {
      nom: 'Diallo',
      prenom: 'El Hadji',
      email: 'fournisseur@stockpro.sn',
      telephone: '+221 77 555 12 34',
      passwordHash: passFournisseur,
      role: 'FOURNISSEUR',
      fournisseurId: fDiallo.id,
      actif: true,
    },
  });
  console.log('Compte Fournisseur créé/mis à jour:', userFournisseur.email);

  // 3. Mise à jour des comptes existants avec prénom et téléphone
  await prisma.user.updateMany({
    where: { email: 'admin@stockpro.sn' },
    data: { prenom: 'Mamadou', nom: 'Diop', telephone: '+221 77 000 00 01' },
  });
  await prisma.user.updateMany({
    where: { email: 'gestionnaire@stockpro.sn' },
    data: { prenom: 'Aïssatou', nom: 'Sané', telephone: '+221 77 000 00 02' },
  });
  await prisma.user.updateMany({
    where: { email: 'vendeur@stockpro.sn' },
    data: { prenom: 'Ousmane', nom: 'Sonko', telephone: '+221 77 000 00 03' },
  });

  // 4. Clients avec prénoms, téléphones et achats
  const passClient = await bcrypt.hash('Client123!', 10);
  const client1 = await prisma.user.upsert({
    where: { email: 'client@stockpro.sn' },
    update: {
      nom: 'Fall',
      prenom: 'Aminata',
      telephone: '+221 77 123 45 67',
      role: 'USER',
      actif: true,
      passwordHash: passClient,
    },
    create: {
      nom: 'Fall',
      prenom: 'Aminata',
      email: 'client@stockpro.sn',
      telephone: '+221 77 123 45 67',
      passwordHash: passClient,
      role: 'USER',
      actif: true,
    },
  });

  const client2 = await prisma.user.upsert({
    where: { email: 'ibrahima.ba@chantier.sn' },
    update: {
      nom: 'Bâ',
      prenom: 'Ibrahima',
      telephone: '+221 78 456 78 90',
      role: 'USER',
      actif: true,
      passwordHash: passClient,
    },
    create: {
      nom: 'Bâ',
      prenom: 'Ibrahima',
      email: 'ibrahima.ba@chantier.sn',
      telephone: '+221 78 456 78 90',
      passwordHash: passClient,
      role: 'USER',
      actif: true,
    },
  });

  const client3 = await prisma.user.upsert({
    where: { email: 'mariama.diallo@btp.sn' },
    update: {
      nom: 'Diallo',
      prenom: 'Mariama',
      telephone: '+221 76 333 44 55',
      role: 'USER',
      actif: true,
      passwordHash: passClient,
    },
    create: {
      nom: 'Diallo',
      prenom: 'Mariama',
      email: 'mariama.diallo@btp.sn',
      telephone: '+221 76 333 44 55',
      passwordHash: passClient,
      role: 'USER',
      actif: true,
    },
  });

  // Client en attente de validation (pour tester le filtre d'approbation)
  await prisma.user.upsert({
    where: { email: 'demba.sow@artisan.sn' },
    update: {
      nom: 'Sow',
      prenom: 'Demba',
      telephone: '+221 70 999 88 77',
      role: 'USER',
      actif: false,
    },
    create: {
      nom: 'Sow',
      prenom: 'Demba',
      email: 'demba.sow@artisan.sn',
      telephone: '+221 70 999 88 77',
      passwordHash: passClient,
      role: 'USER',
      actif: false,
    },
  });

  // 5. Lier des produits aux fournisseurs
  const produits = await prisma.produit.findMany();
  if (produits.length > 0) {
    // Attribuer la moitié des produits à fDiallo et l'autre à fSogerco
    for (let i = 0; i < produits.length; i++) {
      const targetFournisseur = i % 2 === 0 ? fDiallo.id : fSogerco.id;
      await prisma.produit.update({
        where: { id: produits[i].id },
        data: { fournisseurId: targetFournisseur },
      });
    }
    console.log(`${produits.length} produits associés aux fournisseurs ${fDiallo.nom} et ${fSogerco.nom}.`);

    // S'assurer qu'au moins 1 produit de fDiallo est en RUPTURE (stock = 0) et 1 en STOCK CRITIQUE
    // pour démontrer la détection des ruptures !
    const dialloProduits = await prisma.produit.findMany({ where: { fournisseurId: fDiallo.id } });
    if (dialloProduits.length >= 2) {
      // Produit 1 en rupture totale (0 dans tous les dépôts)
      await prisma.stockDepot.updateMany({
        where: { produitId: dialloProduits[0].id },
        data: { quantite: 0 },
      });
      console.log(`Produit en rupture configuré pour Fournisseur: ${dialloProduits[0].nom} (stock = 0)`);

      // Produit 2 en stock critique (quantité <= stockMin)
      await prisma.stockDepot.updateMany({
        where: { produitId: dialloProduits[1].id },
        data: { quantite: 2 },
      });
      await prisma.produit.update({
        where: { id: dialloProduits[1].id },
        data: { stockMin: 10 },
      });
      console.log(`Produit en stock critique configuré: ${dialloProduits[1].nom} (stock = 2, min = 10)`);
    }

    // 6. Enregistrer l'historique d'achats pour les clients (ce qu'ils ont pris / acheté)
    await prisma.achatUtilisateur.deleteMany(); // réinitialiser proprement

    const depot = await prisma.depot.findFirst();
    const depotId = depot ? depot.id : null;

    const achatsData = [
      // Achats d'Aminata Fall
      {
        userId: client1.id,
        produitId: produits[0].id,
        quantite: 5,
        prixUnitaire: produits[0].prixVente,
        montantTotal: 5 * produits[0].prixVente,
        modePaiement: 'WAVE',
        referenceDoc: 'REC-20261110-4821',
        dateAchat: new Date('2026-11-10T14:30:00Z'),
        depotId,
        notes: 'Commande passée en ligne pour travaux rénovation Tilène',
      },
      {
        userId: client1.id,
        produitId: produits[1 % produits.length].id,
        quantite: 2,
        prixUnitaire: produits[1 % produits.length].prixVente,
        montantTotal: 2 * produits[1 % produits.length].prixVente,
        modePaiement: 'ESPECES',
        referenceDoc: 'REC-20261112-1934',
        dateAchat: new Date('2026-11-12T10:15:00Z'),
        depotId,
        notes: 'Achat direct au comptoir Magasin Principal',
      },

      // Achats d'Ibrahima Bâ (Gros acheteur BTP)
      {
        userId: client2.id,
        produitId: produits[2 % produits.length].id,
        quantite: 40,
        prixUnitaire: produits[2 % produits.length].prixVente,
        montantTotal: 40 * produits[2 % produits.length].prixVente,
        modePaiement: 'WAVE',
        referenceDoc: 'REC-20261114-8822',
        dateAchat: new Date('2026-11-14T09:00:00Z'),
        depotId,
        notes: 'Livraison chantier villa Boucotte - Facture proforma validée',
      },
      {
        userId: client2.id,
        produitId: produits[3 % produits.length].id,
        quantite: 15,
        prixUnitaire: produits[3 % produits.length].prixVente,
        montantTotal: 15 * produits[3 % produits.length].prixVente,
        modePaiement: 'ORANGE_MONEY',
        referenceDoc: 'REC-20261116-3041',
        dateAchat: new Date('2026-11-16T16:45:00Z'),
        depotId,
        notes: 'Complément matériaux chantier Escale',
      },

      // Achats de Mariama Diallo (Architecte)
      {
        userId: client3.id,
        produitId: produits[4 % produits.length].id,
        quantite: 8,
        prixUnitaire: produits[4 % produits.length].prixVente,
        montantTotal: 8 * produits[4 % produits.length].prixVente,
        modePaiement: 'WAVE',
        referenceDoc: 'REC-20261117-7719',
        dateAchat: new Date('2026-11-17T11:20:00Z'),
        depotId,
        notes: 'Fournitures finitions peinture et sanitaires',
      },
    ];

    for (const a of achatsData) {
      await prisma.achatUtilisateur.create({ data: a });
    }
    console.log(`✅ ${achatsData.length} achats clients enregistrés avec succès !`);
  }

  console.log('🎉 Seed Fournisseur et Achats terminé avec succès !');
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
