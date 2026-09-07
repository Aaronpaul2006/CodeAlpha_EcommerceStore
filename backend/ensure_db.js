const { Client } = require('pg');

async function main() {
  const client = new Client({
    connectionString: 'postgres://postgres:postgres@localhost:5432/postgres'
  });
  
  try {
    await client.connect();
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'ecommerce_db'");
    if (res.rowCount === 0) {
      console.log('Creating database ecommerce_db...');
      await client.query('CREATE DATABASE ecommerce_db;');
      console.log('Database ecommerce_db created.');
    } else {
      console.log('Database ecommerce_db already exists.');
    }
  } catch (err) {
    console.error('Error ensuring database exists:', err.message);
  } finally {
    await client.end();
  }
}

main();
