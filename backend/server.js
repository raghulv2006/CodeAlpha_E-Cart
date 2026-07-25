const app = require('./app');
const prisma = require('./config/prisma');
const dotenv = require('dotenv');

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Test Prisma Connection
    console.log('⚡ Initializing connection to Neon PostgreSQL via Prisma...');
    await prisma.$connect();
    console.log('✅ Database connected successfully via Prisma ORM.');

    app.listen(PORT, () => {
      console.log(`🚀 E-Commerce Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
      console.log(`🛒 API Base URL: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Database connection error on startup:', error.message);
    console.log('⚠️  Starting Express server in resilient mode...');
    app.listen(PORT, () => {
      console.log(`🚀 E-Commerce Server running on http://localhost:${PORT} (Resilient Mode)`);
    });
  }
}

// Graceful Shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('Disconnected Prisma Client. Server exiting.');
  process.exit(0);
});

startServer();
