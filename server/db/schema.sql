-- ============================================================
-- Canteen Automation App — Database Schema
-- Run: psql -U <user> -d canteen_db -f schema.sql
-- ============================================================

-- Users
CREATE TABLE IF NOT EXISTS users (
  id           SERIAL PRIMARY KEY,
  first_name   VARCHAR(100) NOT NULL,
  last_name    VARCHAR(100) NOT NULL,
  email        VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Canteens
CREATE TABLE IF NOT EXISTS canteens (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  location    VARCHAR(300) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Closed')),
  image_url   TEXT,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Menu Items
CREATE TABLE IF NOT EXISTS menu_items (
  id          SERIAL PRIMARY KEY,
  canteen_id  INTEGER NOT NULL REFERENCES canteens(id) ON DELETE CASCADE,
  name        VARCHAR(200) NOT NULL,
  price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  category    VARCHAR(100) NOT NULL,
  image_url   TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id                SERIAL PRIMARY KEY,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  canteen_id        INTEGER NOT NULL REFERENCES canteens(id),
  total_amount      NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
  status            VARCHAR(50) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled', 'out_for_delivery')),
  delivery_location VARCHAR(300),
  delivery_person   VARCHAR(100),
  payment_qr        TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id           SERIAL PRIMARY KEY,
  order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id INTEGER NOT NULL REFERENCES menu_items(id),
  quantity     INTEGER NOT NULL CHECK (quantity > 0),
  unit_price   NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_menu_items_canteen ON menu_items(canteen_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
