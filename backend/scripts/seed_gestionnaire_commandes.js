const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Gestionnaire de Commandes...');

  const passwordHash = await bcrypt.hash('Commandes123!', 10);

  // 1. Create or update user
  const user = await prisma.user.upsert({
    where: { email: 'commandes@stockpro.sn' },
    update: {
      prenom: 'Oumar',
      nom: 'Sène',
      role: 'GESTIONNAIRE_COMMANDES',
      telephone: '+221 77 888 99 00',
      actif: true,
      passwordHash,
    },
    create: {
      prenom: 'Oumar',
      nom: 'Sène',
      email: 'commandes@stockpro.sn',
      role: 'GESTIONNAIRE_COMMANDES',
      telephone: '+221 77 888 99 00',
      actif: true,
      passwordHash,
    },
  });

  console.log('Created/Updated user:', user.prenom, user.nom, '| Role:', user.role, '| Email:', user.email);

  // 2. Ensure we have sample orders in different states for Order Manager demonstration
  const fournisseur = await prisma.fournisseur.findFirst();
  const produits = await prisma.produit.findMany({ take: 3 });

  if (fournisseur && produits.length >= 2) {
    const p1 = produits[0];
    const p2 = produits[1];

    const sampleOrders = [
      {
        reference: 'CMD-ZIG-2026-001',
        statut: 'EN_ATTENTE',
        notes: 'Commande client chantier Quartier Escale - En attente validation par le gestionnaire',
        lignes: [
          { produitId: p1.id, quantite: 10, prixUnitaire: p1.prixVente, sousTotal: 10 * p1.prixVente },
        ],
        montantTotal: 10 * p1.prixVente,
      },
      {
        reference: 'CMD-ZIG-2026-002',
        statut: 'EN_PREPARATION',
        notes: 'Commande validée - Préparation en cours au Magasin Principal',
        lignes: [
          { produitId: p2.id, quantite: 5, prixUnitaire: p2.prixVente, sousTotal: 5 * p2.prixVente },
        ],
        montantTotal: 5 * p2.prixVente,
      },
      {
        reference: 'CMD-ZIG-2026-003',
        statut: 'VALIDE',
        notes: 'Commande BTP Tilène - Stock réservé, prête pour expédition',
        lignes: [
          { produitId: p1.id, quantite: 20, prixUnitaire: p1.prixVente, sousTotal: 20 * p1.prixVente },
        ],
        montantTotal: 20 * p1.prixVente,
      },
    ];

    for (const ord of sampleOrders) {
      const existing = await prisma.bonCommande.findUnique({ where: { reference: ord.reference } });
      if (!existing) {
        await prisma.bonCommande.create({
          data: {
            reference: ord.reference,
            fournisseurId: fournisseur.id,
            statut: ord.statut,
            montantTotal: ord.montantTotal,
            notes: ord.notes,
            lignes: {
              create: ord.lignes,
            },
          },
        });
        console.log('Created sample order:', ord.reference, '| Statut:', ord.statut);
      }
    }
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
