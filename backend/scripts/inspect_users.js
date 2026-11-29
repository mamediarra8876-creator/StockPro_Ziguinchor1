const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const users = await prisma.user.findMany();
  console.log('USERS:', users.map(u => ({ id: u.id, email: u.email, role: u.role, actif: u.actif })));
}

check().catch(console.error).finally(() => prisma.$disconnect());
