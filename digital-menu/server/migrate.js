import { db } from './db.js';
import { openDatabase, migrate } from './local-db.js';
openDatabase();
await migrate();
await (await db()).close();
console.log('Database is ready.');
