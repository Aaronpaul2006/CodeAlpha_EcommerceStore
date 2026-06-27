const { Sequelize } = require('sequelize');

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.warn('Warning: DATABASE_URL environment variable is missing.');
}

const sequelize = new Sequelize(databaseUrl || 'postgres://localhost:5432/postgres', {
  dialect: 'postgres',
  // Log SQL queries in development, disable logging in production/test
  logging: process.env.NODE_ENV === 'development' ? (msg) => console.log(`[Sequelize]: ${msg}`) : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  dialectOptions: {
    // SSL options can be enabled if connecting to hosted databases requiring SSL (e.g. AWS, Neon, Heroku)
    // ssl: process.env.DB_SSL === 'true' ? { require: true, rejectUnauthorized: false } : false
  }
});

module.exports = sequelize;
