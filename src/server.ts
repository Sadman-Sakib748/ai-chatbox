import dotenv from 'dotenv';
import app from './app.js';
import { initDb, closeDb } from './db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Database Connection
    await initDb();

    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════════════╗
║        AIChat Backend Server Running         ║
╠══════════════════════════════════════════════╣
║ URL: http://localhost:${PORT}
║ ENV: ${process.env.NODE_ENV || 'development'}
╚══════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful Shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down server...');

  try {
    await closeDb();
    console.log('Database closed successfully');
  } catch (error) {
    console.error('Error while closing database:', error);
  }

  process.exit(0);
});

startServer();