// ============================================================
// Health check service — uses shared Prisma client singleton.
// ============================================================
const prisma = require('../prisma/client');

const getHealthStatus = async () => {
  let dbStatus = 'disconnected';

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch (error) {
    dbStatus = `error: ${error.message}`;
  }

  return {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    database: dbStatus,
    version: '1.0.0',
  };
};

module.exports = { getHealthStatus };
