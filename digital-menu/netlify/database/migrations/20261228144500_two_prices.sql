-- Two prices chosen by the owner on 28 December 2026. A price already changed in the admin is left alone.
UPDATE items SET price = 30000, updated_at = now() WHERE id = 'p07-11' AND price = 25000;
UPDATE items SET price2 = 170000, updated_at = now() WHERE id = 'p22-04' AND price = 12000 AND price2 IS NULL;
UPDATE settings SET value = (value::bigint + 1)::text WHERE key = 'revision';
