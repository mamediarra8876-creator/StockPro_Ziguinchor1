const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const commandes = await prisma.bonCommande.findMany({
    select: { id: true, reference: true, statut: true, montantTotal: true }
  });
  const achats = await prisma.achatUtilisateur.findMany({
    select: { id: true, userId: true, produitId: true, montantTotal: true, dateAchat: true, referenceDoc: true }
  });
  console.log('Commandes:', commandes.length);
  console.log('Achats:', achats.length);
}

main().finally(() => prisma.$disconnect());
