// ============================================================
// Prisma seed script — creates default admin, manager, and
// employee accounts for development/testing.
// Run: npm run prisma:seed
// ============================================================
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

const seedUsers = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@performai.com',
    password: 'Admin@123',
    role: 'ADMIN',
    department: 'Administration',
    position: 'System Administrator',
  },
  {
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'manager@performai.com',
    password: 'Manager@123',
    role: 'MANAGER',
    department: 'Engineering',
    position: 'Engineering Manager',
  },
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'employee@performai.com',
    password: 'Employee@123',
    role: 'EMPLOYEE',
    department: 'Engineering',
    position: 'Software Engineer',
  },
];

async function main() {
  console.log('🌱 Seeding database...\n');

  for (const userData of seedUsers) {
    const hashedPassword = await bcrypt.hash(userData.password, SALT_ROUNDS);

    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        ...userData,
        password: hashedPassword,
      },
    });

    console.log(`  ✅ Created ${user.role}: ${user.email} (password: ${userData.password})`);
  }

  console.log('\n🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
