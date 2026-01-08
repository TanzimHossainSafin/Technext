import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Validate and clean DATABASE_URL
let databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  throw new Error('DATABASE_URL environment variable is not set');
}

// Remove quotes and psql command if present
databaseUrl = databaseUrl
  .replace(/^psql\s+['"]?/, '') // Remove "psql " prefix
  .replace(/['"]$/, '') // Remove trailing quotes
  .replace(/^['"]/, '') // Remove leading quotes
  .trim();

if (!databaseUrl) {
  throw new Error('DATABASE_URL is empty after cleaning');
}

// Validate DATABASE_URL format
try {
  new URL(databaseUrl);
} catch (error) {
  throw new Error('Invalid DATABASE_URL format. Please check your .env file.');
}

export const pool = new Pool({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes('neon.tech') || databaseUrl.includes('neon') 
    ? { rejectUnauthorized: false } 
    : false,
});

pool.on('error', (err) => {
  console.error('Database connection error:', err.message);
});

export const query = async (text: string, params?: any[]) => {
  try {
    const res = await pool.query(text, params);
    return res;
  } catch (error) {
    throw error;
  }
};

