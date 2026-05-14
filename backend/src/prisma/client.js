// ============================================================
// Prisma client singleton — ensures only one PrismaClient
// instance exists throughout the application lifecycle.
// ============================================================
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

module.exports = prisma;
