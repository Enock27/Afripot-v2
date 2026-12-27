-- The restaurant's web address, and the one-time code for creating the first owner account.
-- Only a fingerprint of the code is stored. It is deleted once the owner account exists.
UPDATE settings SET value = 'https://menu.afripotcuisine.kitchen' WHERE key = 'menu_url' AND value = 'https://menu.afripotcuisine.com';
INSERT INTO settings (key, value) VALUES ('setup_hash', '874f0c9283e615826c01133469978b61ab7c8a60c452148c2faea2cfa951aaec');
