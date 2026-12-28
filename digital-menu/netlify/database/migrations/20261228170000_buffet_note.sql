-- The buffet price is not per person: it changes with the dishes served.
UPDATE items SET description = 'Price depends on what is on the buffet'
WHERE id IN ('t889', 't891', 't130', 't729', 't730') AND description = 'Price per person';

UPDATE settings SET value = (value::bigint + 1)::text WHERE key = 'revision';
