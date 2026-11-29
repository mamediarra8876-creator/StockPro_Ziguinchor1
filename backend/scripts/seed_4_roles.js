const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('Client123!', 10);
  const client = await prisma.user.upsert({
    where: { email: 'client@stockpro.sn' },
    update: {
      nom: 'Moussa Diédhiou (Client)',
      role: 'USER',
      actif: true,
      passwordHash: hash
    },
    create: {
      nom: 'Moussa Diédhiou (Client)',
      email: 'client@stockpro.sn',
      role: 'USER',
      actif: true,
      passwordHash: hash
    }
  });
  console.log('CLIENT DEMO USER UPSERTED:', client.email, client.role);

  const users = await prisma.user.findMany({ select: { id: true, email: true, role: true, actif: true } });
  console.log('ALL 4 ROLE DEMO USERS IN DB:', users);
}

main().catch(console.error).finally(() => prisma.$disconnect());
