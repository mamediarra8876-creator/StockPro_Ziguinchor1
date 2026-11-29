const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- ENRICHISSEMENT DES PROFILS ET GESTION DES COMMANDES ---');

  const sococim = await prisma.fournisseur.findFirst({
    where: { nom: { contains: 'SOCOCIM' } },
  });

  const dangote = await prisma.fournisseur.findFirst({
    where: { nom: { contains: 'Dangote' } },
  });

  const escaleDepot = await prisma.depot.findFirst({
    where: { nom: { contains: 'Escale' } },
  });

  const boutoutDepot = await prisma.depot.findFirst({
    where: { nom: { contains: 'Boutout' } },
  });

  const tileneDepot = await prisma.depot.findFirst({
    where: { nom: { contains: 'Tilène' } },
  });

  const passwordHash = await bcrypt.hash('Fournisseur123!', 10);
  const clientHash = await bcrypt.hash('Client123!', 10);
  const commandesHash = await bcrypt.hash('Commandes123!', 10);

  // 1. Profil Fournisseur (SOCOCIM Industries)
  const fournisseurUser = await prisma.user.upsert({
    where: { email: 'fournisseur@sococim.sn' },
    update: {
      actif: true,
      role: 'FOURNISSEUR',
      fournisseurId: sococim ? sococim.id : undefined,
    },
    create: {
      email: 'fournisseur@sococim.sn',
      passwordHash: passwordHash,
      nom: 'Ba',
      prenom: 'Abdoulaye (SOCOCIM)',
      telephone: '+221 77 123 45 67',
      role: 'FOURNISSEUR',
      actif: true,
      fournisseurId: sococim ? sococim.id : undefined,
    },
  });
  console.log('✅ Profil Fournisseur configuré:', fournisseurUser.email);

  // 2. Profil Gestionnaire de Commandes
  const gestCommandesUser = await prisma.user.upsert({
    where: { email: 'commandes@stockpro.sn' },
    update: {
      actif: true,
      role: 'GESTIONNAIRE_COMMANDES',
    },
    create: {
      email: 'commandes@stockpro.sn',
      passwordHash: commandesHash,
      nom: 'Ba',
      prenom: 'Aminata (Gestionnaire Commandes)',
      telephone: '+221 77 456 78 90',
      role: 'GESTIONNAIRE_COMMANDES',
      actif: true,
      depotId: escaleDepot ? escaleDepot.id : undefined,
    },
  });
  console.log('✅ Profil Gestionnaire de Commandes configuré:', gestCommandesUser.email);

  // 3. Profil Client (Entreprise BTP Casamance)
  const clientUser = await prisma.user.upsert({
    where: { email: 'client@gmail.com' },
    update: {
      actif: true,
      role: 'USER',
    },
    create: {
      email: 'client@gmail.com',
      passwordHash: clientHash,
      nom: 'Sène',
      prenom: 'Cheikh Tidiane (Client BTP)',
      telephone: '+221 78 987 65 43',
      role: 'USER',
      actif: true,
    },
  });
  console.log('✅ Profil Client configuré:', clientUser.email);

  // 4. Ajouter l'historique des achats pour le Client
  const ciment = await prisma.produit.findFirst({
    where: { nom: { contains: 'SOCOCIM' } },
  });
  const fer12 = await prisma.produit.findFirst({
    where: { nom: { contains: '12mm' } },
  });
  const brouette = await prisma.produit.findFirst({
    where: { nom: { contains: 'Brouette' } },
  });

  // Nettoyer les anciens achats du client pour idempotence
  await prisma.achatUtilisateur.deleteMany({
    where: { userId: clientUser.id },
  });

  if (ciment && escaleDepot) {
    await prisma.achatUtilisateur.create({
      data: {
        userId: clientUser.id,
        produitId: ciment.id,
        quantite: 50,
        prixUnitaire: ciment.prixVente,
        montantTotal: 50 * ciment.prixVente,
        modePaiement: 'WAVE',
        referenceDoc: 'REC-202611-0012',
        depotId: escaleDepot.id,
        notes: 'Chantier Villa Quartier Boudody Ziguinchor',
      },
    });
  }

  if (fer12 && boutoutDepot) {
    await prisma.achatUtilisateur.create({
      data: {
        userId: clientUser.id,
        produitId: fer12.id,
        quantite: 30,
        prixUnitaire: fer12.prixVente,
        montantTotal: 30 * fer12.prixVente,
        modePaiement: 'ORANGE_MONEY',
        referenceDoc: 'REC-202611-0045',
        depotId: boutoutDepot.id,
        notes: 'Ferraillage fondation chantier Tilène',
      },
    });
  }

  if (brouette && escaleDepot) {
    await prisma.achatUtilisateur.create({
      data: {
        userId: clientUser.id,
        produitId: brouette.id,
        quantite: 2,
        prixUnitaire: brouette.prixVente,
        montantTotal: 2 * brouette.prixVente,
        modePaiement: 'ESPECES',
        referenceDoc: 'REC-202611-0078',
        depotId: escaleDepot.id,
        notes: 'Équipement ouvriers',
      },
    });
  }

  console.log('✅ Achats et historique client enregistrés avec succès !');

  // 5. Créer des commandes en différents statuts pour la gestion des commandes
  if (sococim && ciment) {
    const existingCmd = await prisma.bonCommande.findFirst({
      where: { reference: 'CMD-BC-2026-004' },
    });
    if (!existingCmd) {
      const bc = await prisma.bonCommande.create({
        data: {
          reference: 'CMD-BC-2026-004',
          fournisseurId: sococim.id,
          statut: 'EN_ATTENTE',
          montantTotal: 900000,
          lignes: {
            create: [
              {
                produitId: ciment.id,
                quantite: 200,
                prixUnitaire: 4500,
                sousTotal: 900000,
              },
            ],
          },
        },
      });
      console.log('✅ Commande en attente créée pour SOCOCIM:', bc.reference);
    }
  }

  console.log('--- INITIALISATION COMPLÈTE DES 6 PROFILS RÉUSSIE ---');
}

main()
  .catch((e) => {
    console.error('Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
