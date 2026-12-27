// One small interface over Postgres. Online it uses the hosted database.
// On your own computer, local-db.js plugs in an embedded Postgres saved in ./data.

const url = () => process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;
let ready;

async function hosted() {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString: url(), max: 3, idleTimeoutMillis: 10_000 });
  pool.on('error', (e) => console.error('database connection dropped:', e.message));
  return {
    query: async (text, params) => (await pool.query(text, params)).rows,
    exec: (text) => pool.query(text),
    tx: async (fn) => {
      const c = await pool.connect();
      try {
        await c.query('BEGIN');
        const out = await fn(async (text, params) => (await c.query(text, params)).rows);
        await c.query('COMMIT');
        return out;
      } catch (e) {
        await c.query('ROLLBACK').catch(() => {});
        throw e;
      } finally {
        c.release();
      }
    },
    close: () => pool.end(),
  };
}

export const useDatabase = (driver) => { ready = driver; };
export const hasHostedDatabase = () => !!url();

export function db() {
  if (!ready) {
    if (url()) ready = hosted();
    else throw new Error('No database is connected. Set NETLIFY_DB_URL or DATABASE_URL.');
  }
  return ready;
}
