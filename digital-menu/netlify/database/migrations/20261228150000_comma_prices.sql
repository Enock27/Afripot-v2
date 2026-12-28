-- The owner wants every price written with a comma: 5,000.
UPDATE settings SET value = 'comma' WHERE key = 'number_style' AND value = 'printed';
UPDATE settings SET value = (value::bigint + 1)::text WHERE key = 'revision';
