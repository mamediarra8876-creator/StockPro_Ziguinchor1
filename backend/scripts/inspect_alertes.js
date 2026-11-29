const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const h = await prisma.historiqueAlerte.findMany({
    select: {
      id: true,
      message: true,
      sentAt: true,
      alerteId: true,
      alerte: {
        select: {
          type: true,
          produit: { select: { nom: true } }
        }
      }
    }
  });
  console.log('ALL HISTORIQUE:', JSON.stringify(h, null, 2));
}

check().catch(console.error).finally(() => prisma.$disconnect());
