// Local use only. This file is never sent to Netlify.
import { readdir, readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { db, useDatabase, hasHostedDatabase } from './db.js';

async function embedded(dir) {
  const { PGlite } = await import('@electric-sql/pglite');
  if (dir) await mkdir(dir, { recursive: true });
  const lite = dir ? new PGlite(dir) : new PGlite();
  await lite.waitReady;
  return {
    query: async (text, params) => (await lite.query(text, params)).rows,
    exec: (text) => lite.exec(text),
    tx: (fn) => lite.transaction((t) => fn(async (text, params) => (await t.query(text, params)).rows)),
    close: () => lite.close(),
  };
}

export function openDatabase(dir = process.env.LOCAL_DB || './data/menu-db') {
  if (!hasHostedDatabase()) useDatabase(embedded(dir === 'memory' ? null : dir));
}

// Netlify applies these files by itself on deploy. This is for local use and other Postgres hosts.
export async function migrate() {
  const d = await db();
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../netlify/database/migrations');
  await d.exec('CREATE TABLE IF NOT EXISTS _applied (name text PRIMARY KEY)');
  const done = new Set((await d.query('SELECT name FROM _applied')).map((r) => r.name));
  for (const f of (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()) {
    if (done.has(f)) continue;
    const sql = await readFile(path.join(dir, f), 'utf8');
    await d.exec(`BEGIN;\n${sql}\nINSERT INTO _applied VALUES ('${f}');\nCOMMIT;`);
    console.log('database: applied', f);
  }
}
