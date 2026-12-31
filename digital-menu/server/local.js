// Runs the whole system on your own computer: npm start
import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';

if (existsSync('.env')) for (const l of readFileSync('.env', 'utf8').split(/\r?\n/)) {
  const m = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(l);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
if (!process.env.SETUP_CODE) {
  process.env.SETUP_CODE = randomBytes(5).toString('hex');
  writeFileSync('.env', `SETUP_CODE=${process.env.SETUP_CODE}\n`, { flag: 'a' });
}
if (!existsSync('dist/index.html')) { console.error('First run:  npm run build'); process.exit(1); }

const { db } = await import('./db.js');
const { openDatabase, migrate } = await import('./local-db.js');
const { default: api } = await import('./app.js');
openDatabase();
await migrate();

const app = new Hono();
app.all('/api/*', (c) => api.fetch(c.req.raw, { ip: getConnInfo(c).remote.address }));
app.get('/admin', (c) => c.redirect('/admin/'));
// Same security headers as online, read from netlify.toml.
const rules = readFileSync('netlify.toml', 'utf8').split('[[headers]]').slice(1).map((b) => ({
  path: /for = "(.*?)"/.exec(b)[1].replace(/\*$/, ''), all: /for = ".*\*"/.test(b),
  set: [...b.matchAll(/^\s+([A-Za-z-]+) = "(.*)"$/gm)].filter(([, k]) => k !== 'Strict-Transport-Security'),
}));
app.use('*', async (c, next) => { await next(); for (const r of rules) if (r.all ? c.req.path.startsWith(r.path) : c.req.path === r.path) for (const [, k, v] of r.set) c.header(k, v); });
app.use('*', serveStatic({ root: './dist' }));

const port = +process.env.PORT || 3000;
const server = serve({ fetch: app.fetch, port }, async () => {
  const lan = Object.values(networkInterfaces()).flat().find((n) => n.family === 'IPv4' && !n.internal && !n.address.startsWith('169.'))?.address;
  const [n] = await (await db()).query('SELECT count(*)::int n FROM users');
  console.log(`\n  Public menu:   http://localhost:${port}/`);
  console.log(`  Admin:         http://localhost:${port}/admin/`);
  if (lan) console.log(`  On your phone: http://${lan}:${port}/   (same Wi-Fi)`);
  if (!n.n) console.log(`\n  Setup code for your first login: ${process.env.SETUP_CODE}`);
  console.log('\n  Keep this window open. Press Ctrl+C to stop.\n');
});
const stop = async () => { server.close(); await (await db()).close(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
