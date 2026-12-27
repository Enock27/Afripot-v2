-- The website on the cover pages moved to afripotcuisine.kitchen. An address already changed in Settings is kept.
UPDATE settings SET value = 'afripotcuisine.kitchen' WHERE key = 'contact_web' AND value = 'afripotcuisine.com';
-- Phones that saved an earlier version of the menu fetch it again.
UPDATE settings SET value = (value::bigint + 1)::text WHERE key = 'revision';
