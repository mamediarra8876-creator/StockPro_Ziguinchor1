const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const prods = await prisma.produit.findMany({
    select: { id: true, nom: true, photo: true, createdAt: true, updatedAt: true }
  });
  console.log('PRODUCTS IN DB WITH DATES:');
  for (const p of prods) {
    console.log(`- "${p.nom}" | photo: ${p.photo ? (p.photo.length > 50 ? p.photo.slice(0, 30) + '... (' + p.photo.length + ' chars)' : p.photo) : 'NONE'} | created: ${p.createdAt.toISOString()}`);
  }
}

check().finally(() => prisma.$disconnect());
