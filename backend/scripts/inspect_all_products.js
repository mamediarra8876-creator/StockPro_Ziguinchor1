const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const prods = await prisma.produit.findMany({
    select: { id: true, nom: true, photo: true, famille: { select: { nom: true } } }
  });
  console.log('Total products in DB:', prods.length);
  prods.forEach(p => {
    console.log(`- [${p.famille ? p.famille.nom : 'Sans famille'}] ${p.nom} : photo = ${p.photo ? p.photo.slice(0, 40) + '...' : 'NULL'}`);
  });
}

check().finally(() => prisma.$disconnect());
