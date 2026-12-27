-- The phone, email and website printed on the cover pages. The owner can change them in Settings.
INSERT INTO settings (key, value) VALUES
  ('contact_phone', '+250 795 304 581'),
  ('contact_email', 'afripotcuisine@gmail.com'),
  ('contact_web', 'afripotcuisine.com')
ON CONFLICT (key) DO NOTHING;
