// ============================================================
// Server entry point — starts the Express server and handles
// graceful shutdown on SIGTERM / SIGINT.
// ============================================================
const app = require('./app');
const config = require('./config');

const PORT = config.port;

const server = app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║                                              ║
  ║   🚀  Performa API Server                   ║
  ║                                              ║
  ║   Environment : ${config.nodeEnv.padEnd(27)}║
  ║   Port        : ${String(PORT).padEnd(27)}║
  ║   URL         : http://localhost:${String(PORT).padEnd(12)}║
  ║                                              ║
  ╚══════════════════════════════════════════════╝
  `);
});

// --------------- Graceful shutdown ---------------
const shutdown = (signal) => {
  console.log(`\n⚡ ${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('✅ Server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// --------------- Unhandled errors ---------------
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});
