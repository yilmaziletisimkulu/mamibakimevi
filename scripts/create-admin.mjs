import { PrismaClient } from '../node_modules/.prisma/client/index.js';
import bcrypt from '../node_modules/bcryptjs/index.js';

const prisma = new PrismaClient();

const password = process.env.ADMIN_PASSWORD;
if (!password) {
  console.error('❌ ADMIN_PASSWORD env değişkeni tanımlı değil. .env dosyanıza ekleyin.');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 10);
const user = await prisma.user.upsert({
  where: { email: 'admin@mamibakimevi.com' },
  update: { passwordHash: hash, role: 'ADMIN' },
  create: { email: 'admin@mamibakimevi.com', name: 'Mami Admin', role: 'ADMIN', passwordHash: hash },
});
console.log('✅ Admin oluşturuldu:', user.email, '/', user.role);

await prisma.setting.upsert({
  where: { key: 'whatsappEnabled' },
  update: {},
  create: { key: 'whatsappEnabled', value: 'false' },
});

await prisma.$disconnect();
