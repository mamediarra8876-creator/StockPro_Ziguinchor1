const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const p1 = await prisma.produit.findFirst({ where: { nom: { contains: 'Truelle' } } });
  const p2 = await prisma.produit.findFirst({ where: { nom: { contains: 'Disque' } } });
  console.log('Truelle photo starts with:', p1 ? p1.photo.slice(0, 50) : 'none');
  console.log('Disque photo starts with:', p2 ? p2.photo.slice(0, 50) : 'none');
}

main().finally(() => prisma.$disconnect());
