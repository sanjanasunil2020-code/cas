-- ============================================================
-- Canteen Automation App — Seed Data
-- Run AFTER schema.sql:
-- psql -U <user> -d canteen_db -f seed.sql
-- ============================================================

-- Clear existing data (safe to re-run)
TRUNCATE order_items, orders, menu_items, canteens RESTART IDENTITY CASCADE;

-- ════════════════════════════════════════════════════════════
-- Canteens
-- ════════════════════════════════════════════════════════════
INSERT INTO canteens (name, location, status, image_url, description) VALUES
  ('Cafe Zamorin',      'Admin Block, Ground Floor',        'Open',   '/zamorin.jpeg', 'Full meals, snacks, and beverages.'),
  ('South Delicacies',  'Admin Block, Ground Floor',        'Open',   '/south delicacies.jpeg', 'Quick snacks, coffee, and sandwiches.'),
  ('North Delicacies',  'Admin Block, Ground Floor',        'Open',   '/northdelicacies.jpeg', 'Healthy salads, bowls, and juices.'),
  ('Bell pepper',         'PG Block, Basement Canteen',       'Open',   '/bellpepper.jpeg', 'Tea, coffee, and light refreshments.'),
  ('Shalom Kitchen',    'PG Block, Basement Canteen',       'Open',   '/shaloms.jpeg', 'Authentic biryani, curries, and tandoor specials.'),
  ('Fresh Bites',       'Sports Complex, Ground Floor',     'Closed', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', 'Smoothie bowls, wraps, and protein shakes.');

-- ════════════════════════════════════════════════════════════
-- Menu Items — Canteen 1: Cafe Zamorin
-- ════════════════════════════════════════════════════════════
INSERT INTO menu_items (canteen_id, name, price, category, image_url) VALUES
  (1, 'Tea',             20,  'Beverages', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (1, 'Coffee',          20,  'Beverages', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (1, 'Badam Milk',      25,  'Beverages', '/badammilk.jpg'),
  (1, 'Chicken Cutlet',  30,  'Snacks',    '/cutlet.jpg'),
  (1, 'Donut',           40,  'Sweets',    'https://images.unsplash.com/photo-1551024601-bec78aea704b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (1, 'Banana Fritters', 15,  'Snacks',    '/bananafitter.jpg');

-- ════════════════════════════════════════════════════════════
-- Menu Items — Canteen 2: South Delicacies
-- ════════════════════════════════════════════════════════════
INSERT INTO menu_items (canteen_id, name, price, category, image_url) VALUES
  (2, 'Idly Set',            40,  'Breakfast', 'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Dosa Set',            40,  'Breakfast', 'https://images.unsplash.com/photo-1627308595229-7830f5c9c66e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Ghee Roast',          60,  'Breakfast', 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Chicken Dosa',        80,  'Breakfast', 'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Parotta',             15,  'Breakfast', 'https://images.unsplash.com/photo-1628224796726-1b4ffc73193e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Egg Curry',           50,  'Breakfast', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Chicken Curry',       70,  'Breakfast', 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Puttu Kadala',        70,  'COMBOS',    'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Appam + Chicken',     90,  'COMBOS',    'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Idiappam Veg Kurma',  70,  'COMBOS',    'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (2, 'Puttu + Chicken',     90,  'COMBOS',    'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60');

-- ════════════════════════════════════════════════════════════
-- Menu Items — Canteen 3: North Delicacies
-- ════════════════════════════════════════════════════════════
INSERT INTO menu_items (canteen_id, name, price, category, image_url) VALUES
  (3, 'Veg Thali',        80,  'Meals',    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (3, 'Paneer Butter Masala', 120, 'Meals', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (3, 'Dal Makhani',      90,  'Meals',    'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (3, 'Veg Biryani',      100, 'Rice',     'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (3, 'Jeera Rice',       60,  'Rice',     'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (3, 'Lassi',            40,  'Beverages','https://images.unsplash.com/photo-1561049501-e1f96bdd98fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (3, 'Masala Chai',      20,  'Beverages','https://images.unsplash.com/photo-1544787219-7f47ccb76574?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60');

-- ════════════════════════════════════════════════════════════
-- Menu Items — Canteen 4: Bell pepper
-- ════════════════════════════════════════════════════════════
INSERT INTO menu_items (canteen_id, name, price, category, image_url) VALUES
  (4, 'Tea',          15,  'Beverages', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (4, 'Coffee',       20,  'Beverages', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (4, 'Veg Puff',     25,  'Snacks',    'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (4, 'Egg Puff',     30,  'Snacks',    'https://images.unsplash.com/photo-1631452180519-c014fe946bc0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (4, 'Samosa',       15,  'Snacks',    'https://images.unsplash.com/photo-1601050690597-df0568f70950?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (4, 'Sandwich',     50,  'Snacks',    'https://images.unsplash.com/photo-1553909489-cd47e0907980?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60');

-- ════════════════════════════════════════════════════════════
-- Menu Items — Canteen 5: Shalom Kitchen
-- ════════════════════════════════════════════════════════════
INSERT INTO menu_items (canteen_id, name, price, category, image_url) VALUES
  (5, 'Chicken Biryani',  140, 'Biryani',  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (5, 'Mutton Biryani',   180, 'Biryani',  'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (5, 'Veg Biryani',      100, 'Biryani',  'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (5, 'Butter Chicken',   160, 'Curries',  'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (5, 'Fish Curry',       120, 'Curries',  'https://images.unsplash.com/photo-1631452180519-c014fe946bc0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (5, 'Tandoori Chicken', 200, 'Tandoor',  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (5, 'Naan',             30,  'Breads',   'https://images.unsplash.com/photo-1628224796726-1b4ffc73193e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (5, 'Roti',             15,  'Breads',   'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60');

-- ════════════════════════════════════════════════════════════
-- Menu Items — Canteen 6: Fresh Bites (Closed, but seeded for completeness)
-- ════════════════════════════════════════════════════════════
INSERT INTO menu_items (canteen_id, name, price, category, image_url) VALUES
  (6, 'Smoothie Bowl',    120, 'Bowls',    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (6, 'Protein Wrap',     90,  'Wraps',    'https://images.unsplash.com/photo-1553909489-cd47e0907980?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (6, 'Protein Shake',    80,  'Shakes',   'https://images.unsplash.com/photo-1561049501-e1f96bdd98fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
  (6, 'Avocado Toast',    100, 'Bowls',    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60');
