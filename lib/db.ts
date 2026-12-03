import { Pool } from 'pg';

// Serverless platforms run many instances at once; keep each one's share of DB connections small.
const SERVERLESS_POOL_MAX = 3;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ...(process.env.VERCEL === '1' ? { max: SERVERLESS_POOL_MAX } : {}),
});

export default pool;
