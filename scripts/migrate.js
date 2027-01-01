// Applies db/schema.sql through the direct (unpooled) connection string.
const fs = require('node:fs');
const path = require('node:path');
const { Client } = require('pg');

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL_UNPOOLED or DATABASE_URL must be set.');
  }
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  const client = new Client({
    connectionString: url.replace('sslmode=require', 'sslmode=verify-full'),
  });
  await client.connect();
  try {
    await client.query(sql);
    console.log('Applied db/schema.sql');
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
