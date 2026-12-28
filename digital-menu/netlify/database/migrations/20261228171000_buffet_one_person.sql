-- The owner confirmed that the buffet prices are for one person.
UPDATE items SET description = 'Price for one person, depends on what is on the buffet'
WHERE id IN ('t889', 't891', 't130', 't729', 't730') AND description = 'Price depends on what is on the buffet';

UPDATE settings SET value = (value::bigint + 1)::text WHERE key = 'revision';
