const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Initialisation Complète Module Avis & Litiges ---');

  // Trouver nos utilisateurs clés
  const clientUser = await prisma.user.findFirst({ where: { role: 'USER' } });
  const vendeurUser = await prisma.user.findFirst({ where: { role: 'VENDEUR' } });
  const gestUser = await prisma.user.findFirst({ where: { role: 'GESTIONNAIRE' } });
  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });

  const ciment = await prisma.produit.findFirst({ where: { nom: { contains: 'Ciment' } } });
  const fer = await prisma.produit.findFirst({ where: { nom: { contains: 'Fer' } } });
  const tuyau = await prisma.produit.findFirst({ where: { nom: { contains: 'Tuyau' } } });

  // 1. Assurer qu'il y a un achat réel pour le client
  if (clientUser && ciment) {
    const achatExiste = await prisma.achatUtilisateur.findFirst({ where: { userId: clientUser.id } });
    if (!achatExiste) {
      await prisma.achatUtilisateur.create({
        data: {
          userId: clientUser.id,
          produitId: ciment.id,
          quantite: 50,
          prixUnitaire: 4500,
          montantTotal: 225000,
          modePaiement: 'WAVE',
          referenceDoc: 'REC-2026-0042',
          notes: 'Livraison chantier Boucotte Ziguinchor',
        },
      });
      console.log('✓ Achat certifié créé pour le client.');
    }
  }

  // 2. Mettre à jour les avis avec des photos, des réponses vendeurs, et un avis signalé
  const avis1 = await prisma.avis.findFirst({ where: { titre: { contains: 'Ciment SOCOCIM' } } });
  if (avis1) {
    await prisma.avis.update({
      where: { id: avis1.id },
      data: {
        userId: clientUser?.id || null,
        commandeRef: 'REC-2026-0042',
        reponseVendeur: 'Merci pour votre confiance ! Nous veillons scrupuleusement au stockage au sec dans notre dépôt de Ziguinchor.',
        dateReponseVendeur: new Date(),
        vendeurNom: 'Ousmane Fall (Vendeur Comptoir)',
        vendeurId: vendeurUser?.id || null,
      },
    });
  }

  // Créer un avis signalé pour test de modération Gestionnaire/Admin
  const avisSignaleExiste = await prisma.avis.findFirst({ where: { signale: true } });
  if (!avisSignaleExiste) {
    await prisma.avis.create({
      data: {
        userId: clientUser?.id || null,
        auteurNom: 'Utilisateur Anonyme',
        auteurRole: 'CLIENT',
        produitId: fer?.id || null,
        commandeRef: 'BC-2026-0002',
        note: 1,
        titre: 'Matériel livré en retard et non conforme !',
        commentaire: 'Ce commerçant est un voleur, fuyez absolument cette boutique !!!',
        statut: 'PUBLIE',
        signale: true,
        signalementsCount: 2,
        motifSignalement: 'Propos diffamatoires et insultes non fondées signalés par le vendeur.',
        dateSignalement: new Date(),
        signaleParNom: 'Ousmane Fall (VENDEUR)',
      },
    });
    console.log('✓ Avis signalé créé pour test de modération.');
  }

  // 3. Mettre à jour les litiges avec des messages de médiation, attribution et historique
  const litige1 = await prisma.litige.findFirst({ where: { reference: 'LIT-2026-0001' } });
  if (litige1) {
    await prisma.litige.update({
      where: { id: litige1.id },
      data: {
        declarantId: clientUser?.id || null,
        vendeurId: vendeurUser?.id || null,
        vendeurNom: 'Ousmane Fall (Vendeur)',
        gestionnaireId: gestUser?.id || null,
        gestionnaireNom: 'Fatou Sow (Gestionnaire Stock)',
        statut: 'RESOLU',
        bonCommandeRef: 'BC-2026-0002',
        preuves: 'Photo des sacs humides jointe lors de la livraison.',
        propositionSolution: 'Remplacement des 4 sacs de ciment au Dépôt Central de Boucotte.',
        solutionNotes: '4 sacs de ciment neufs remis le 19/11/2026 avec bon d’avoir.',
        remboursement: 18000,
        dateResolution: new Date(),
      },
    });

    const msgCount = await prisma.litigeMessage.count({ where: { litigeId: litige1.id } });
    if (msgCount === 0) {
      await prisma.litigeMessage.create({
        data: {
          litigeId: litige1.id,
          auteurId: clientUser?.id,
          auteurNom: 'Cheikh Tidiane Sène (Client BTP)',
          auteurRole: 'CLIENT',
          message: 'Bonjour, sur les 50 sacs livrés ce matin à Lindiane, 4 sacs ont pris la pluie pendant le trajet.',
          piecesJointes: 'Preuve photo constat chantier',
        },
      });

      await prisma.litigeMessage.create({
        data: {
          litigeId: litige1.id,
          auteurId: vendeurUser?.id,
          auteurNom: 'Ousmane Fall (Vendeur)',
          auteurRole: 'VENDEUR',
          message: 'Désolé pour ce désagrément causé par la bâche du camion. Je propose un remplacement immédiat au Dépôt Central.',
          type: 'PROPOSITION_SOLUTION',
        },
      });

      await prisma.litigeMessage.create({
        data: {
          litigeId: litige1.id,
          auteurId: gestUser?.id,
          auteurNom: 'Fatou Sow (Gestionnaire Stock)',
          auteurRole: 'GESTIONNAIRE',
          message: 'Médiation validée : Bon de sortie de remplacement n°BS-449 émis sans aucun frais supplémentaire.',
          type: 'DECISION',
        },
      });
      console.log('✓ Fil de discussion de médiation créé pour LIT-2026-0001.');
    }
  }

  // 4. Notifications
  const notifCount = await prisma.notificationLitige.count();
  if (notifCount === 0) {
    await prisma.notificationLitige.create({
      data: {
        roleCible: 'ADMIN',
        titre: 'Nouveau litige à attribuer',
        message: 'Dossier LIT-2026-0003 en attente d’attribution à un gestionnaire.',
      },
    });
    await prisma.notificationLitige.create({
      data: {
        roleCible: 'GESTIONNAIRE',
        titre: 'Avis client signalé',
        message: 'Un avis contenant des propos diffamatoires requiert votre examen de modération.',
      },
    });
    console.log('✓ Notifications initiales générées.');
  }

  console.log('--- Fin de l’initialisation ! ---');
}

main().catch(console.error).finally(() => prisma.$disconnect());
