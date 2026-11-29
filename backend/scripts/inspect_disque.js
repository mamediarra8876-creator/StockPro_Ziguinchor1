const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const p = await prisma.produit.findFirst({ where: { nom: { contains: 'Disque' } } });
  const raw = p.photo.replace('data:image/svg+xml;base64,', '');
  const xml = Buffer.from(raw, 'base64').toString('utf-8');
  console.log('XML for Disque:', xml);
}

main().finally(() => prisma.$disconnect());
