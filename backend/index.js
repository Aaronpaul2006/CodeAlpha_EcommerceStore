// 1. Load environment variables from .env file
require('dotenv').config();

const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Bootstraps the application.
 * Authenticates database connection first, then starts Express server.
 */
async function bootstrap() {
  try {
    console.log('Initializing database connection...');
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    // Start listening for incoming HTTP requests
    const server = app.listen(PORT, () => {
      console.log(`Server is running in [${NODE_ENV}] mode on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });

    // Graceful Shutdown logic
    const handleShutdown = async (signal) => {
      console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
      
      server.close(async () => {
        console.log('HTTP server closed.');
        try {
          await sequelize.close();
          console.log('Database connection pool drained.');
          process.exit(0);
        } catch (err) {
          console.error('Error during database disconnection:', err);
          process.exit(1);
        }
      });
      
      // Force shutdown if taking too long
      setTimeout(() => {
        console.error('Graceful shutdown timeout exceeded. Forcing process exit...');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
    process.on('SIGINT', () => handleShutdown('SIGINT'));

  } catch (error) {
    console.error('Database connection test failed. Server startup aborted.');
    console.error('Error Details:', error);
    process.exit(1);
  }
}

bootstrap();
