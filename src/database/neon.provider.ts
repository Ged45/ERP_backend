import { Pool } from 'pg';

export function createPool(url: string | undefined): Pool {
  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Copy .env.example to .env or run `neon deploy` to pull it.',
    );
  }
  if (!/^postgres(ql)?:\/\//.test(url)) {
    throw new Error(
      'DATABASE_URL must be a Postgres connection string that starts with postgresql://',
    );
  }
  // Neon URLs say sslmode=require. verify-full keeps TLS checks and avoids the pg warning.
  const connectionString = url.replace('sslmode=require', 'sslmode=verify-full');
  const pool = new Pool({ connectionString, max: 5 });
  // An idle disconnect (for example when the compute scales to zero) must not crash the app.
  pool.on('error', (error) => {
    console.error('Postgres pool error:', error.message);
  });
  return pool;
}
