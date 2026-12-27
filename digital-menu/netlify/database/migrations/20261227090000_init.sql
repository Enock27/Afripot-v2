-- AfriPot digital menu: tables

CREATE TABLE categories (
  id         text PRIMARY KEY,
  name       text NOT NULL,
  section    text NOT NULL CHECK (section IN ('food','drinks')),
  layout     text NOT NULL DEFAULT 'list' CHECK (layout IN ('list','table')),
  sort       integer NOT NULL DEFAULT 0,
  active     boolean NOT NULL DEFAULT true
);

-- A slot is one printed position on an original menu page.
CREATE TABLE slots (
  id          text PRIMARY KEY,
  category_id text NOT NULL,
  kind        text NOT NULL
);

CREATE TABLE images (
  id         text PRIMARY KEY,
  mime       text NOT NULL,
  bytes      bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE items (
  id             text PRIMARY KEY,
  category_id    text NOT NULL REFERENCES categories(id),
  slot_id        text UNIQUE REFERENCES slots(id),
  name           text NOT NULL,
  description    text NOT NULL DEFAULT '',
  measure        text NOT NULL DEFAULT '',
  price          integer CHECK (price >= 0),
  price2         integer CHECK (price2 >= 0),
  printed_price  integer,   -- old printed price, only ever shown to staff
  printed_price2 integer,
  image_id       text REFERENCES images(id) ON DELETE SET NULL,
  active         boolean NOT NULL DEFAULT true,
  sort           integer NOT NULL DEFAULT 0,
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX items_category ON items(category_id);

CREATE TABLE users (
  id            text PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  role          text NOT NULL CHECK (role IN ('owner','editor')),
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id    text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE TABLE login_failures (
  key text NOT NULL,
  at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX login_failures_key ON login_failures(key, at);

CREATE TABLE settings (
  key   text PRIMARY KEY,
  value text NOT NULL
);

INSERT INTO settings (key, value) VALUES
  ('revision', '1'),
  ('menu_url', 'https://menu.afripotcuisine.com'),
  ('number_style', 'printed'),
  ('jump_button', 'off'),
  ('adobe_kit', '');
