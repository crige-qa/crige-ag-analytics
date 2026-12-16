-- Crige packaging: holds the generated dashboard session key when JWT_SECRET is not set.
CREATE TABLE IF NOT EXISTS app_settings (
  name TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
