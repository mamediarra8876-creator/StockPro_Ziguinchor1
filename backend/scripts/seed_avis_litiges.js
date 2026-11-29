const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Initialisation des Avis & Signalements de Litiges ---');

  // Trouver des produits réels pour lier les avis
  const ciment = await prisma.produit.findFirst({ where: { nom: { contains: 'Ciment' } } });
  const fer = await prisma.produit.findFirst({ where: { nom: { contains: 'Fer' } } });
  const tuyau = await prisma.produit.findFirst({ where: { nom: { contains: 'Tuyau' } } });
  const peinture = await prisma.produit.findFirst({ where: { nom: { contains: 'Peinture' } } });
  const cable = await prisma.produit.findFirst({ where: { nom: { contains: 'Câble' } } });

  // 1. Initialiser Avis Clients
  const countAvis = await prisma.avis.count();
  if (countAvis === 0) {
    const avisInitiaux = [
      {
        auteurNom: 'Mamadou Lamine Sané (Entreprise BTP Boucotte)',
        auteurRole: 'CLIENT',
        produitId: ciment?.id || null,
        note: 5,
        titre: 'Ciment SOCOCIM 50kg CPJ 45 irréprochable',
        commentaire: 'Sacs bien secs et livrés dans l’heure sur notre chantier à Boucotte. La prise du béton est parfaite pour nos fondations R+2.',
      },
      {
        auteurNom: 'GIE Plomberie & Assainissement Casamance',
        auteurRole: 'CLIENT',
        produitId: tuyau?.id || null,
        note: 5,
        titre: 'Tuyaux PVC Pression PN10 conformes et solides',
        commentaire: 'Très bon conditionnement, pas d’écrasement lors du transport. Prix le plus compétitif de tout Ziguinchor.',
      },
      {
        auteurNom: 'Ousmane Diédhiou (Artisan Maçon)',
        auteurRole: 'CLIENT',
        produitId: fer?.id || null,
        note: 4,
        titre: 'Fer à béton 12mm de bonne rigidité',
        commentaire: 'Acier conforme, longueur exacte de 12 mètres. Juste prévoir un déchargement plus rapide au dépôt portuaire.',
      },
      {
        auteurNom: 'Entreprise Sud Rénovation SARL',
        auteurRole: 'CLIENT',
        produitId: peinture?.id || null,
        note: 5,
        titre: 'Peinture Pantex blanche haut pouvoir couvrant',
        commentaire: 'Deux couches ont suffi pour un rendu éclatant sur façade extérieure. Excellente tenue face à l’humidité de Casamance.',
      },
      {
        auteurNom: 'Ibrahima Fall (Électricien Bâtiment)',
        auteurRole: 'CLIENT',
        produitId: cable?.id || null,
        note: 5,
        titre: 'Câble cuivre 2.5mm² très souple et bien isolé',
        commentaire: 'Gaine épaisse conforme aux normes de sécurité, dénudage facile. Paiement Wave reçu immédiatement.',
      },
      {
        auteurNom: 'Cabinet Ingénierie Diop & Frères',
        auteurRole: 'CLIENT',
        produitId: null,
        note: 5,
        titre: 'Service StockPro Ziguinchor très professionnel',
        commentaire: 'Gestion des bons de commande rapide et traçabilité claire des dépôts. Règlements Wave et Orange Money très pratiques.',
      },
    ];

    for (const a of avisInitiaux) {
      await prisma.avis.create({ data: a });
    }
    console.log(`✓ 6 avis clients créés avec succès.`);
  }

  // 2. Initialiser Signalements de Litiges
  const countLitiges = await prisma.litige.count();
  if (countLitiges === 0) {
    const litigesInitiaux = [
      {
        reference: 'LIT-2026-0001',
        type: 'PRODUIT_DEFECTUEUX',
        titre: '4 sacs de ciment durcis par infiltration de pluie',
        description: 'Lors du déchargement au chantier de Lindiane, 4 sacs sur 50 étaient humides et le ciment a commencé à durcir.',
        priorite: 'URGENTE',
        statut: 'RESOLU',
        declarantNom: 'Moussa Sonko (Chantier Lindiane)',
        declarantEmail: 'sonko.btp@gmail.com',
        declarantTel: '+221 77 654 32 10',
        bonCommandeRef: 'BC-2026-0002',
        solutionNotes: '4 sacs de ciment neufs remplacés le jour même au Dépôt Central sans aucun surcoût.',
        remboursement: 18000,
      },
      {
        reference: 'LIT-2026-0002',
        type: 'QUANTITE_INCORRECTE',
        titre: 'Écart de métrage sur rouleau de grillage de clôture',
        description: 'La facture mentionnait un rouleau de 25m mais après pose nous constatons seulement 20m effectifs.',
        priorite: 'MOYENNE',
        statut: 'EN_COURS',
        declarantNom: 'Abdoulaye Badji',
        declarantEmail: 'badji.cloture@yahoo.fr',
        declarantTel: '+221 78 123 45 67',
        bonCommandeRef: 'BC-2026-0003',
        solutionNotes: 'Vérification en cours avec le magasinier du Dépôt Portuaire.',
        remboursement: 0,
      },
      {
        reference: 'LIT-2026-0003',
        type: 'RETARD_LIVRAISON',
        titre: 'Retard de 4 heures sur camion de gravier et sable',
        description: 'La toupie bétonnière était prête à 8h mais le camion de gravier est arrivé à 12h30, entraînant une attente des ouvriers.',
        priorite: 'URGENTE',
        statut: 'OUVERT',
        declarantNom: 'GIE Bâtisseurs de Ziguinchor',
        declarantEmail: 'batisseurs.zig@gmail.com',
        declarantTel: '+221 76 890 12 34',
        bonCommandeRef: 'BC-2026-0005',
        solutionNotes: null,
        remboursement: 0,
      },
      {
        reference: 'LIT-2026-0004',
        type: 'FACTURE_ERREUR',
        titre: 'Double débit Wave lors du règlement de la commande',
        description: 'Lors du scan QR Wave au comptoir, deux débits de 35 000 FCFA ont été enregistrés sur l’application Wave du client.',
        priorite: 'URGENTE',
        statut: 'RESOLU',
        declarantNom: 'Awa Coly',
        declarantEmail: 'awa.coly@hotmail.com',
        declarantTel: '+221 77 987 65 43',
        bonCommandeRef: 'BC-2026-0001',
        solutionNotes: 'Remboursement Wave de 35 000 FCFA effectué et confirmé par capture de transaction.',
        remboursement: 35000,
      },
    ];

    for (const l of litigesInitiaux) {
      await prisma.litige.create({ data: l });
    }
    console.log(`✓ 4 litiges de démonstration enregistrés.`);
  }

  console.log('--- Terminé ! ---');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
