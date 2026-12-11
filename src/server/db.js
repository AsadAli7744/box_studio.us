import pg from 'pg';

const { Pool } = pg;

let pool;

export function databaseUrl() {
  return String(process.env.DATABASE_URL || '').trim();
}

export function dbConfigured() {
  return Boolean(databaseUrl());
}

export function getPool() {
  if (!dbConfigured()) {
    throw new Error('Set DATABASE_URL to a Postgres connection string.');
  }
  if (!pool) {
    pool = new Pool({
      connectionString: databaseUrl(),
      ssl: process.env.DATABASE_SSL === 'false'
        ? false
        : process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: false }
          : undefined,
      max: 5,
    });
  }
  return pool;
}

export async function query(text, params) {
  return getPool().query(text, params);
}
