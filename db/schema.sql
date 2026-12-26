CREATE TABLE places (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  description TEXT,
  area        TEXT,
  address     TEXT,
  hours       TEXT,
  website     TEXT,
  price_level TEXT,
  rating      NUMERIC(2,1),
  image_url   TEXT,          -- S3 object path
  user_id     TEXT,          -- Cognito "sub" of the owner
  created_at  TIMESTAMPTZ DEFAULT now()
);