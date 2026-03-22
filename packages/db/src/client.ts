import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Load env if DATABASE_URL not already set (e.g. when running seed/migrations directly)
if (!process.env.DATABASE_URL) {
  // Support both ESM (__dirname unavailable) and CJS
  const dir = typeof __dirname !== 'undefined'
    ? __dirname
    : dirname(fileURLToPath(import.meta.url));
  config({ path: resolve(dir, '../../../services/api/.env') });
}

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString, { ssl: 'require' });
export const db = drizzle(client, { schema });
