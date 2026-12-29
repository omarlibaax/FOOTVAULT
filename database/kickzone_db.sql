-- =====================================================================
--  KICKZONE database
--  Import with phpMyAdmin (Import tab) or:
--    C:\xampp\mysql\bin\mysql.exe -u root < kickzone_db.sql
--
--  Creates everything from scratch. If kickzone_db already exists its
--  KICKZONE tables are DROPPED first, so do not re-import on a live shop.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS kickzone_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kickzone_db;
SET NAMES utf8mb4;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS support_messages, wishlist_items, product_reviews, image_credits, login_attempts, auth_tokens, payments, order_items, orders,
  cart_items, carts, product_sizes, product_images, product_categories, products,
  categories, users;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------- users
CREATE TABLE users (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name   VARCHAR(120) NOT NULL,
  email       VARCHAR(190) NOT NULL,
  phone       VARCHAR(30)  NOT NULL DEFAULT '',
  password    VARCHAR(255) NOT NULL COMMENT 'password_hash() output',
  role        ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  is_active   TINYINT(1) NOT NULL DEFAULT 1 COMMENT '0 = blocked by an admin',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role, created_at)
) ENGINE=InnoDB;

-- ----------------------------------------------------------- categories
CREATE TABLE categories (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(80) NOT NULL,
  description   VARCHAR(255) NOT NULL DEFAULT '',
  UNIQUE KEY uq_categories_name (category_name)
) ENGINE=InnoDB;

-- ------------------------------------------------------------- products
CREATE TABLE products (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id  INT UNSIGNED NOT NULL COMMENT 'main category',
  product_name VARCHAR(160) NOT NULL,
  club_name    VARCHAR(80)  NOT NULL COMMENT 'club or national team',
  team_type    ENUM('club','national') NOT NULL DEFAULT 'club',
  kit_type     ENUM('Home','Away','Third','Training') NOT NULL DEFAULT 'Home',
  season       VARCHAR(10)  NOT NULL,
  description  TEXT NOT NULL,
  price        DECIMAL(10,2) NOT NULL,
  sale_price   DECIMAL(10,2) NULL,
  main_image   VARCHAR(255) NOT NULL DEFAULT '',
  hero_image   VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'wide image for the homepage slider',
  is_featured  TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'shown in the homepage slider',
  badge        ENUM('New','Bestseller','Sale') NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_products_category (category_id),
  KEY idx_products_team (team_type, club_name),
  KEY idx_products_season (season),
  KEY idx_products_price (price),
  KEY idx_products_created (created_at),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  CONSTRAINT chk_products_price CHECK (price > 0),
  CONSTRAINT chk_products_sale CHECK (sale_price IS NULL OR (sale_price > 0 AND sale_price < price))
) ENGINE=InnoDB;

-- A jersey can sit in several categories (e.g. Club Jerseys + Home Jerseys).
-- The main category is always listed here as well.
CREATE TABLE product_categories (
  product_id  INT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (product_id, category_id),
  KEY idx_pc_category (category_id),
  CONSTRAINT fk_pc_product  FOREIGN KEY (product_id)  REFERENCES products(id)   ON DELETE CASCADE,
  CONSTRAINT fk_pc_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE product_images (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  image_path VARCHAR(255) NOT NULL,
  KEY idx_images_product (product_id),
  CONSTRAINT fk_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE product_sizes (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id     INT UNSIGNED NOT NULL,
  size           ENUM('S','M','L','XL','XXL') NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_product_size (product_id, size),
  CONSTRAINT fk_sizes_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT chk_stock CHECK (stock_quantity >= 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------- carts
CREATE TABLE carts (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_carts_user (user_id),
  CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cart_items (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cart_id    INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  size       ENUM('S','M','L','XL','XXL') NOT NULL,
  quantity   INT UNSIGNED NOT NULL DEFAULT 1,
  UNIQUE KEY uq_cart_line (cart_id, product_id, size),
  KEY idx_cart_items_product (product_id),
  CONSTRAINT fk_cart_items_cart    FOREIGN KEY (cart_id)    REFERENCES carts(id)    ON DELETE CASCADE,
  CONSTRAINT fk_cart_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT chk_cart_qty CHECK (quantity > 0)
) ENGINE=InnoDB;

-- --------------------------------------------------------------- orders
CREATE TABLE orders (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id          INT UNSIGNED NULL COMMENT 'NULL = guest checkout',
  order_number     VARCHAR(24) NOT NULL,
  customer_name    VARCHAR(120) NOT NULL,
  customer_email   VARCHAR(190) NOT NULL,
  customer_phone   VARCHAR(30)  NOT NULL,
  country          VARCHAR(80)  NOT NULL,
  city             VARCHAR(80)  NOT NULL,
  shipping_address VARCHAR(255) NOT NULL,
  subtotal         DECIMAL(10,2) NOT NULL,
  shipping_fee     DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_amount     DECIMAL(10,2) NOT NULL,
  payment_method   ENUM('cod','online') NOT NULL,
  payment_status   ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  order_status     ENUM('pending','confirmed','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_orders_number (order_number),
  KEY idx_orders_user (user_id, created_at),
  KEY idx_orders_status (order_status),
  KEY idx_orders_created (created_at),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE order_items (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id     INT UNSIGNED NOT NULL,
  product_id   INT UNSIGNED NULL COMMENT 'NULL once the product is deleted; name and price stay',
  product_name VARCHAR(160) NOT NULL,
  size         ENUM('S','M','L','XL','XXL') NOT NULL,
  quantity     INT UNSIGNED NOT NULL,
  unit_price   DECIMAL(10,2) NOT NULL,
  KEY idx_order_items_order (order_id),
  KEY idx_order_items_product (product_id),
  CONSTRAINT fk_order_items_order   FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE payments (
  id                    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id              INT UNSIGNED NOT NULL,
  payment_method        VARCHAR(30) NOT NULL COMMENT 'cod or stripe',
  transaction_reference VARCHAR(255) NULL,
  amount                DECIMAL(10,2) NOT NULL,
  payment_status        ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  created_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_payments_reference (transaction_reference),
  KEY idx_payments_order (order_id),
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------- sign-in support
-- "Remember me" tokens. Only a SHA-256 hash of the secret half is stored.
CREATE TABLE auth_tokens (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED NOT NULL,
  selector       CHAR(24) NOT NULL,
  validator_hash CHAR(64) NOT NULL,
  expires_at     DATETIME NOT NULL,
  UNIQUE KEY uq_tokens_selector (selector),
  KEY idx_tokens_user (user_id),
  CONSTRAINT fk_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Failed sign-ins, used to slow down password guessing.
CREATE TABLE login_attempts (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email        VARCHAR(190) NOT NULL,
  ip_address   VARCHAR(45) NOT NULL,
  attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_attempts_email (email, attempted_at),
  KEY idx_attempts_ip (ip_address, attempted_at)
) ENGINE=InnoDB;

-- =====================================================================
--  Sample data
-- =====================================================================

-- Test accounts (passwords are in README.md - change them before going live)
INSERT INTO users (id, full_name, email, phone, password, role) VALUES
(1, 'Store Admin',   'admin@kickzone.test',    '+10000000000', '$2y$10$smdizO3y5OieBdcs4OCpvepFq.wdGJdQHcDg3UOeOWqpadShM1.rC', 'admin'),
(2, 'Test Customer', 'customer@kickzone.test', '+10000000001', '$2y$10$xKXJrl0YdN4cnyXtAk00OOasfVSiWfO2QhbIXlK.xGuWq7h82SP8G', 'customer');

INSERT INTO categories (id, category_name, description) VALUES
(1, 'Club Jerseys',          'Jerseys from club sides around the world.'),
(2, 'National Team Jerseys', 'International shirts.'),
(3, 'Home Jerseys',          'First-choice home kits.'),
(4, 'Away Jerseys',          'Away kits.'),
(5, 'Third Jerseys',         'Third and cup kits.'),
(6, 'Training Jerseys',      'Training and warm-up tops.');

INSERT INTO products (id, category_id, product_name, club_name, team_type, kit_type, season, description, price, sale_price, main_image, hero_image, is_featured, badge, created_at) VALUES
(1, 1, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '24/25', 'The all-white home shirt with gold piping along the seams and black shoulder stripes. A soft crew collar and light, sweat-wicking knit keep it comfortable in the stands and on the pitch.', 109.99, NULL, 'uploads/products/realmadrid-home.webp', 'uploads/products/hero-realmadrid.webp', 1, 'New', NOW() - INTERVAL 1 DAY),
(2, 1, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '24/25', 'Broad blue and garnet stripes with a dark blue yoke. Cut in a regular fit from breathable knit fabric with a ribbed crew collar.', 104.99, NULL, 'uploads/products/barcelona-home.webp', '', 0, 'New', NOW() - INTERVAL 2 DAY),
(3, 1, 'Liverpool Home Jersey', 'Liverpool', 'club', 'Home', '24/25', 'Deep red with a crisp white collar and cuffs. A clean, classic home shirt in quick-drying fabric.', 109.99, NULL, 'uploads/products/liverpool-home.webp', '', 0, 'Bestseller', NOW() - INTERVAL 3 DAY),
(4, 1, 'Manchester City Home Jersey', 'Man City', 'club', 'Home', '24/25', 'Sky blue with navy collar and cuff detailing. Lightweight knit with ventilated side panels.', 109.99, NULL, 'uploads/products/mancity-home.webp', '', 0, 'New', NOW() - INTERVAL 4 DAY),
(5, 2, 'Germany Home Jersey', 'Germany', 'national', 'Home', '24/25', 'White with a black, red and gold fade across the shoulders. Slim side panels and a soft crew collar.', 109.99, 89.99, 'uploads/products/germany-home.webp', '', 0, 'Sale', NOW() - INTERVAL 5 DAY),
(6, 1, 'Manchester United Home Jersey', 'Man United', 'club', 'Home', '24/25', 'Bold red with white shoulder stripes and black trim. Regular fit with a ribbed collar and cuffs.', 104.99, NULL, 'uploads/products/manutd-home.webp', '', 0, 'Bestseller', NOW() - INTERVAL 6 DAY),
(7, 2, 'Brazil Home Jersey', 'Brazil', 'national', 'Home', '24/25', 'The famous yellow with green collar and cuffs. Light, airy fabric made for warm match days.', 99.99, NULL, 'uploads/products/brazil-home.webp', 'uploads/products/hero-brazil.webp', 1, 'Bestseller', NOW() - INTERVAL 7 DAY),
(8, 2, 'Argentina Home Jersey', 'Argentina', 'national', 'Home', '24/25', 'Sky blue and white stripes finished with dark navy trim and shoulder stripes. Soft crew collar, regular fit.', 99.99, NULL, 'uploads/products/argentina-home.webp', 'uploads/products/hero-argentina.webp', 1, 'New', NOW() - INTERVAL 8 DAY),
(9, 1, 'Arsenal Home Jersey', 'Arsenal', 'club', 'Home', '24/25', 'Red body with contrasting white sleeves. Breathable knit fabric and a ribbed white collar.', 104.99, NULL, 'uploads/products/arsenal-home.webp', '', 0, NULL, NOW() - INTERVAL 12 DAY),
(10, 1, 'Bayern Munich Home Jersey', 'Bayern Munich', 'club', 'Home', '24/25', 'Tonal red front panel with white shoulder stripes and a darker red collar.', 104.99, NULL, 'uploads/products/bayern-home.webp', '', 0, NULL, NOW() - INTERVAL 14 DAY),
(11, 1, 'Paris Saint-Germain Home Jersey', 'PSG', 'club', 'Home', '24/25', 'Navy with a wide red centre stripe edged in white. Red cuffs complete the look.', 109.99, NULL, 'uploads/products/psg-home.webp', '', 0, 'New', NOW() - INTERVAL 16 DAY),
(12, 1, 'Juventus Home Jersey', 'Juventus', 'club', 'Home', '24/25', 'Black and white stripes with gold detailing. Regular fit with a black ribbed collar.', 99.99, 79.99, 'uploads/products/juventus-home.webp', '', 0, 'Sale', NOW() - INTERVAL 20 DAY),
(13, 1, 'Inter Milan Home Jersey', 'Inter Milan', 'club', 'Home', '24/25', 'Blue and black stripes with black trim, in light, fast-drying fabric.', 99.99, NULL, 'uploads/products/inter-home.webp', '', 0, NULL, NOW() - INTERVAL 22 DAY),
(14, 1, 'AC Milan Home Jersey', 'AC Milan', 'club', 'Home', '24/25', 'Red and black stripes in the traditional broad cut, with a black crew collar.', 99.99, NULL, 'uploads/products/milan-home.webp', '', 0, NULL, NOW() - INTERVAL 24 DAY),
(15, 2, 'France Home Jersey', 'France', 'national', 'Home', '24/25', 'Deep blue with a white collar and red cuffs. Simple, sharp and easy to wear.', 99.99, NULL, 'uploads/products/france-home.webp', '', 0, NULL, NOW() - INTERVAL 26 DAY),
(16, 2, 'Germany Away Jersey', 'Germany', 'national', 'Away', '24/25', 'A pink to purple fade across the whole shirt, with a purple collar and cuffs.', 109.99, NULL, 'uploads/products/germany-away.webp', '', 0, 'Bestseller', NOW() - INTERVAL 28 DAY),
(17, 1, 'Barcelona Away Jersey', 'Barcelona', 'club', 'Away', '24/25', 'Black with a slim garnet and blue chest band. The same colours pick out the collar and cuffs.', 104.99, NULL, 'uploads/products/barcelona-away.webp', '', 0, NULL, NOW() - INTERVAL 30 DAY),
(18, 1, 'Real Madrid Away Jersey', 'Real Madrid', 'club', 'Away', '24/25', 'Bright orange with black trim and shoulder stripes. Stands out on any pitch.', 109.99, NULL, 'uploads/products/realmadrid-away.webp', '', 0, NULL, NOW() - INTERVAL 32 DAY),
(19, 1, 'Liverpool Away Jersey', 'Liverpool', 'club', 'Away', '23/24', 'Dark green with an off-white collar and darker sleeves. Last season''s away shirt at a reduced price.', 99.99, 64.99, 'uploads/products/liverpool-away.webp', '', 0, 'Sale', NOW() - INTERVAL 200 DAY),
(20, 1, 'Manchester City Third Jersey', 'Man City', 'club', 'Third', '23/24', 'Bright lime with a subtle diagonal line pattern and black trim.', 99.99, 69.99, 'uploads/products/mancity-third.webp', '', 0, 'Sale', NOW() - INTERVAL 210 DAY),
(21, 1, 'Real Madrid Training Jersey', 'Real Madrid', 'club', 'Training', '24/25', 'A slate grey training top with a neon chest line. Looser cut and extra ventilation for hard sessions.', 64.99, NULL, 'uploads/products/realmadrid-training.webp', '', 0, NULL, NOW() - INTERVAL 34 DAY);

INSERT INTO product_categories (product_id, category_id) VALUES
(1, 1), (1, 3),
(2, 1), (2, 3),
(3, 1), (3, 3),
(4, 1), (4, 3),
(5, 2), (5, 3),
(6, 1), (6, 3),
(7, 2), (7, 3),
(8, 2), (8, 3),
(9, 1), (9, 3),
(10, 1), (10, 3),
(11, 1), (11, 3),
(12, 1), (12, 3),
(13, 1), (13, 3),
(14, 1), (14, 3),
(15, 2), (15, 3),
(16, 2), (16, 4),
(17, 1), (17, 4),
(18, 1), (18, 4),
(19, 1), (19, 4),
(20, 1), (20, 5),
(21, 1), (21, 6);

INSERT INTO product_images (product_id, image_path) VALUES
(1, 'uploads/products/realmadrid-home-back.webp'),
(1, 'uploads/products/realmadrid-home-detail.webp'),
(2, 'uploads/products/barcelona-home-back.webp'),
(3, 'uploads/products/liverpool-home-back.webp'),
(4, 'uploads/products/mancity-home-back.webp'),
(5, 'uploads/products/germany-home-back.webp'),
(6, 'uploads/products/manutd-home-back.webp'),
(6, 'uploads/products/manutd-home-detail.webp'),
(7, 'uploads/products/brazil-home-back.webp'),
(7, 'uploads/products/brazil-home-detail.webp'),
(8, 'uploads/products/argentina-home-back.webp'),
(8, 'uploads/products/argentina-home-detail.webp'),
(9, 'uploads/products/arsenal-home-back.webp'),
(9, 'uploads/products/arsenal-home-detail.webp'),
(10, 'uploads/products/bayern-home-back.webp'),
(10, 'uploads/products/bayern-home-detail.webp'),
(11, 'uploads/products/psg-home-back.webp'),
(11, 'uploads/products/psg-home-detail.webp'),
(12, 'uploads/products/juventus-home-back.webp'),
(12, 'uploads/products/juventus-home-detail.webp'),
(13, 'uploads/products/inter-home-back.webp'),
(13, 'uploads/products/inter-home-detail.webp'),
(14, 'uploads/products/milan-home-back.webp'),
(14, 'uploads/products/milan-home-detail.webp'),
(15, 'uploads/products/france-home-back.webp'),
(15, 'uploads/products/france-home-detail.webp'),
(16, 'uploads/products/germany-away-back.webp'),
(16, 'uploads/products/germany-away-detail.webp'),
(17, 'uploads/products/barcelona-away-back.webp'),
(17, 'uploads/products/barcelona-away-detail.webp'),
(18, 'uploads/products/realmadrid-away-back.webp'),
(18, 'uploads/products/realmadrid-away-detail.webp'),
(19, 'uploads/products/liverpool-away-back.webp'),
(19, 'uploads/products/liverpool-away-detail.webp'),
(20, 'uploads/products/mancity-third-back.webp'),
(20, 'uploads/products/mancity-third-detail.webp'),
(21, 'uploads/products/realmadrid-training-back.webp'),
(21, 'uploads/products/realmadrid-training-detail.webp');

-- A few sizes start sold out or low on stock so those states can be seen
INSERT INTO product_sizes (product_id, size, stock_quantity) VALUES
  (1, 'S', 12), (1, 'M', 25), (1, 'L', 25), (1, 'XL', 22), (1, 'XXL', 10),
  (2, 'S', 19), (2, 'M', 23), (2, 'L', 32), (2, 'XL', 20), (2, 'XXL', 8),
  (3, 'S', 17), (3, 'M', 21), (3, 'L', 30), (3, 'XL', 18), (3, 'XXL', 0),
  (4, 'S', 15), (4, 'M', 28), (4, 'L', 28), (4, 'XL', 16), (4, 'XXL', 13),
  (5, 'S', 13), (5, 'M', 26), (5, 'L', 26), (5, 'XL', 23), (5, 'XXL', 11),
  (6, 'S', 20), (6, 'M', 24), (6, 'L', 24), (6, 'XL', 21), (6, 'XXL', 9),
  (7, 'S', 18), (7, 'M', 22), (7, 'L', 31), (7, 'XL', 19), (7, 'XXL', 16),
  (8, 'S', 16), (8, 'M', 20), (8, 'L', 29), (8, 'XL', 17), (8, 'XXL', 14),
  (9, 'S', 14), (9, 'M', 27), (9, 'L', 27), (9, 'XL', 24), (9, 'XXL', 12),
  (10, 'S', 12), (10, 'M', 25), (10, 'L', 25), (10, 'XL', 22), (10, 'XXL', 10),
  (11, 'S', 19), (11, 'M', 23), (11, 'L', 32), (11, 'XL', 20), (11, 'XXL', 8),
  (12, 'S', 0), (12, 'M', 21), (12, 'L', 30), (12, 'XL', 18), (12, 'XXL', 15),
  (13, 'S', 15), (13, 'M', 28), (13, 'L', 28), (13, 'XL', 16), (13, 'XXL', 13),
  (14, 'S', 13), (14, 'M', 26), (14, 'L', 26), (14, 'XL', 23), (14, 'XXL', 11),
  (15, 'S', 20), (15, 'M', 24), (15, 'L', 24), (15, 'XL', 21), (15, 'XXL', 9),
  (16, 'S', 18), (16, 'M', 22), (16, 'L', 31), (16, 'XL', 19), (16, 'XXL', 16),
  (17, 'S', 16), (17, 'M', 20), (17, 'L', 29), (17, 'XL', 17), (17, 'XXL', 14),
  (18, 'S', 14), (18, 'M', 27), (18, 'L', 27), (18, 'XL', 24), (18, 'XXL', 12),
  (19, 'S', 12), (19, 'M', 3), (19, 'L', 25), (19, 'XL', 22), (19, 'XXL', 0),
  (20, 'S', 19), (20, 'M', 23), (20, 'L', 2), (20, 'XL', 20), (20, 'XXL', 8),
  (21, 'S', 17), (21, 'M', 21), (21, 'L', 30), (21, 'XL', 18), (21, 'XXL', 15);

-- 55 KICKZONE designs, seasons 20/21 to 26/27.
-- Safe to run more than once: jerseys that are already in the shop are skipped.
CREATE TEMPORARY TABLE new_jerseys (
  slug VARCHAR(60) PRIMARY KEY, category_id INT, kit_category INT, product_name VARCHAR(160), club_name VARCHAR(80),
  team_type VARCHAR(10), kit_type VARCHAR(10), season VARCHAR(10), description TEXT, price DECIMAL(10,2), sale_price DECIMAL(10,2),
  badge VARCHAR(12), age_hours INT, s INT, m INT, l INT, xl INT, xxl INT
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO new_jerseys VALUES
('realmadrid-home-2627', 1, 3, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '26/27', 'White with raspberry shoulder stripes and dark green collar and cuffs. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, 'New', 21, 10, 23, 26, 19, 11),
('realmadrid-away-2627', 1, 4, 'Real Madrid Away Jersey', 'Real Madrid', 'club', 'Away', '26/27', 'Deep forest green with cream shoulder stripes and a cream collar. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, 'New', 22, 15, 20, 23, 16, 8),
('realmadrid-third-2627', 1, 5, 'Real Madrid Third Jersey', 'Real Madrid', 'club', 'Third', '26/27', 'Rich raspberry with a cream collar and slim shoulder stripes. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, NULL, 23, 12, 17, 20, 21, 13),
('liverpool-home-2627', 1, 3, 'Liverpool Home Jersey', 'Liverpool', 'club', 'Home', '26/27', 'Dark red with a scattered line pattern in cream and shoulder stripes to match. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, 'New', 24, 17, 22, 25, 18, 10),
('arsenal-home-2627', 1, 3, 'Arsenal Home Jersey', 'Arsenal', 'club', 'Home', '26/27', 'Bright red body with white sleeves and red shoulder stripes. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, 'New', 25, 0, 19, 22, 15, 7),
('arsenal-away-2627', 1, 4, 'Arsenal Away Jersey', 'Arsenal', 'club', 'Away', '26/27', 'Navy with yellow stripes on the shoulders, red trim and a quiet wave pattern. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, 'New', 26, 11, 16, 27, 20, 12),
('barcelona-home-2627', 1, 3, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '26/27', 'Garnet and blue stripes in mixed widths with a darker blue centre. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 27, 16, 21, 24, 17, 9),
('barcelona-away-2627', 1, 4, 'Barcelona Away Jersey', 'Barcelona', 'club', 'Away', '26/27', 'Near-black fading into deep violet at the hem, with gold details. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, NULL, 28, 13, 18, 21, 14, 2),
('manutd-home-2627', 1, 3, 'Manchester United Home Jersey', 'Man United', 'club', 'Home', '26/27', 'Classic red with a white-edged collar and white shoulder stripes. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, 'New', 29, 10, 23, 26, 19, 11),
('manutd-away-2627', 1, 4, 'Manchester United Away Jersey', 'Man United', 'club', 'Away', '26/27', 'Royal blue with fine tonal pinstripes and red shoulder stripes. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, NULL, 30, 15, 20, 23, 16, 8),
('chelsea-home-2627', 1, 3, 'Chelsea Home Jersey', 'Chelsea', 'club', 'Home', '26/27', 'Deep royal blue with gold details. Clean, simple and classic. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, NULL, 31, 12, 17, 20, 21, 13),
('juventus-home-2627', 1, 3, 'Juventus Home Jersey', 'Juventus', 'club', 'Home', '26/27', 'Black and white stripes with black shoulder lines and gold details. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, NULL, 32, 17, 22, 25, 18, 10),
('spain-home-2627', 2, 3, 'Spain Home Jersey', 'Spain', 'national', 'Home', '26/27', 'Warm red with yellow pinstripes, navy sleeves and a navy collar. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'Bestseller', 33, 14, 19, 22, 15, 7),
('norway-home-2627', 2, 3, 'Norway Home Jersey', 'Norway', 'national', 'Home', '26/27', 'Red with a bold navy and white cross across the chest. A KICKZONE design inspired by the season’s colours.', 104.99, NULL, 'New', 34, 0, 16, 27, 20, 12),
('barcelona-home-2526', 1, 3, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '25/26', 'Blue and garnet stripes that melt into each other from side to side. A KICKZONE design inspired by the season’s colours.', 99.99, NULL, NULL, 3600, 16, 21, 24, 17, 9),
('liverpool-home-2526', 1, 3, 'Liverpool Home Jersey', 'Liverpool', 'club', 'Home', '25/26', 'Strawberry red with white collar, cuffs and shoulder stripes. A KICKZONE design inspired by the season’s colours.', 99.99, NULL, 'Bestseller', 3601, 13, 18, 21, 14, 14),
('realmadrid-home-2526', 1, 3, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '25/26', 'White with gold piping down both sides and black shoulder stripes. A KICKZONE design inspired by the season’s colours.', 99.99, NULL, NULL, 3602, 10, 23, 26, 19, 11),
('manutd-home-2526', 1, 3, 'Manchester United Home Jersey', 'Man United', 'club', 'Home', '25/26', 'Red body with a faded abstract pattern on black-trimmed sleeves. A KICKZONE design inspired by the season’s colours.', 99.99, 79.99, 'Sale', 3603, 15, 20, 23, 16, 8),
('realmadrid-home-2324', 1, 3, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '23/24', 'White with navy and gold lines around the collar and shoulders. A KICKZONE design inspired by the season’s colours.', 89.99, 69.99, 'Sale', 9600, 12, 17, 20, 21, 2),
('arsenal-home-2324', 1, 3, 'Arsenal Home Jersey', 'Arsenal', 'club', 'Home', '23/24', 'Red with white sleeves and gold piping down the front. A KICKZONE design inspired by the season’s colours.', 89.99, NULL, NULL, 9601, 17, 22, 25, 18, 10),
('bayern-home-2324', 1, 3, 'Bayern Munich Home Jersey', 'Bayern Munich', 'club', 'Home', '23/24', 'White body with bright red sleeves and red trim. A KICKZONE design inspired by the season’s colours.', 89.99, NULL, NULL, 9602, 14, 19, 22, 15, 7),
('mancity-home-2324', 1, 3, 'Manchester City Home Jersey', 'Man City', 'club', 'Home', '23/24', 'Sky blue with a soft wave pattern and a white collar. A KICKZONE design inspired by the season’s colours.', 89.99, 64.99, 'Sale', 9603, 11, 16, 27, 20, 12),
('argentina-home-2223', 2, 3, 'Argentina Home Jersey', 'Argentina', 'national', 'Home', '22/23', 'Sky blue and white stripes with gold details, in the style of a winning year. A KICKZONE design inspired by the season’s colours.', 94.99, NULL, 'Bestseller', 19200, 0, 21, 24, 17, 9),
('barcelona-home-2223', 1, 3, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '22/23', 'Blue and garnet stripes under a deep navy yoke. A KICKZONE design inspired by the season’s colours.', 84.99, NULL, NULL, 19201, 13, 18, 21, 14, 14),
('arsenal-home-2223', 1, 3, 'Arsenal Home Jersey', 'Arsenal', 'club', 'Home', '22/23', 'Red body and white sleeves with navy accents. A KICKZONE design inspired by the season’s colours.', 84.99, NULL, NULL, 19202, 10, 23, 26, 19, 11),
('liverpool-away-2223', 1, 4, 'Liverpool Away Jersey', 'Liverpool', 'club', 'Away', '22/23', 'White with swirling lines in teal and red. A KICKZONE design inspired by the season’s colours.', 84.99, 59.99, 'Sale', 19203, 15, 20, 23, 16, 8),
('manutd-home-2122', 1, 3, 'Manchester United Home Jersey', 'Man United', 'club', 'Home', '21/22', 'Plain, bold red with a white collar and white cuffs. A KICKZONE design inspired by the season’s colours.', 79.99, NULL, NULL, 27600, 12, 17, 20, 21, 13),
('realmadrid-home-2122', 1, 3, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '21/22', 'White with blue shoulder stripes and a touch of orange at the cuffs. A KICKZONE design inspired by the season’s colours.', 79.99, 59.99, 'Sale', 27601, 17, 22, 25, 18, 10),
('chelsea-home-2122', 1, 3, 'Chelsea Home Jersey', 'Chelsea', 'club', 'Home', '21/22', 'Royal blue with an all-over zigzag pattern and yellow trim. A KICKZONE design inspired by the season’s colours.', 79.99, NULL, NULL, 27602, 14, 19, 22, 15, 7),
('bayern-home-2122', 1, 3, 'Bayern Munich Home Jersey', 'Bayern Munich', 'club', 'Home', '21/22', 'Two shades of red in wide bands with white shoulder stripes. A KICKZONE design inspired by the season’s colours.', 79.99, NULL, NULL, 27603, 11, 16, 27, 20, 2),
('liverpool-home-2021', 1, 3, 'Liverpool Home Jersey', 'Liverpool', 'club', 'Home', '20/21', 'Bright red with teal and white trim at the collar and cuffs. A KICKZONE design inspired by the season’s colours.', 74.99, NULL, NULL, 36000, 16, 21, 24, 17, 9),
('barcelona-home-2021', 1, 3, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '20/21', 'Blue and garnet stripes divided by thin yellow lines. A KICKZONE design inspired by the season’s colours.', 74.99, 54.99, 'Sale', 36001, 0, 18, 21, 14, 14),
('realmadrid-away-2021', 1, 4, 'Real Madrid Away Jersey', 'Real Madrid', 'club', 'Away', '20/21', 'Soft pink with navy shoulder stripes and navy details. A KICKZONE design inspired by the season’s colours.', 74.99, NULL, NULL, 36002, 10, 23, 26, 19, 11),
('arsenal-away-2021', 1, 4, 'Arsenal Away Jersey', 'Arsenal', 'club', 'Away', '20/21', 'White with a burgundy marble line pattern and burgundy trim. A KICKZONE design inspired by the season’s colours.', 74.99, 49.99, 'Sale', 36003, 15, 20, 23, 16, 8),
('acmilan-home-2627', 1, 3, 'AC Milan Home Jersey', 'AC Milan', 'club', 'Home', '26/27', 'Wide red and black stripes with black sleeves and a red-edged finish. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 12, 12, 17, 20, 21, 13),
('intermilan-home-2627', 1, 3, 'Inter Milan Home Jersey', 'Inter Milan', 'club', 'Home', '26/27', 'Black and bright blue stripes with zigzag edges and gold details. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 13, 17, 22, 25, 18, 10),
('bayern-home-2627', 1, 3, 'Bayern Munich Home Jersey', 'Bayern Munich', 'club', 'Home', '26/27', 'Red on red pinstripes with a white collar, white cuffs and white shoulder piping. A KICKZONE design inspired by the season’s colours.', 114.99, NULL, 'New', 14, 14, 19, 22, 15, 7),
('mancity-home-2627', 1, 3, 'Manchester City Home Jersey', 'Man City', 'club', 'Home', '26/27', 'Sky blue that is deeper at the shoulders and fades lighter towards the hem, with white trim. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 15, 11, 16, 27, 20, 12),
('psg-home-2627', 1, 3, 'Paris Saint-Germain Home Jersey', 'PSG', 'club', 'Home', '26/27', 'Royal blue with a wide red centre stripe framed in white. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 16, 16, 21, 24, 17, 9),
('argentina-home-2627', 2, 3, 'Argentina Home Jersey', 'Argentina', 'national', 'Home', '26/27', 'White with sky blue stripes that shift from light to dark, navy trim and gold details. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 17, 13, 18, 21, 14, 14),
('brazil-home-2627', 2, 3, 'Brazil Home Jersey', 'Brazil', 'national', 'Home', '26/27', 'Canary yellow with a dark green collar and cuffs, and green lines down the sides. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 18, 0, 23, 26, 19, 2),
('france-home-2627', 2, 3, 'France Home Jersey', 'France', 'national', 'Home', '26/27', 'Royal blue under a navy diagonal pattern, with a white collar and copper details. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 19, 15, 20, 23, 16, 8),
('germany-home-2627', 2, 3, 'Germany Home Jersey', 'Germany', 'national', 'Home', '26/27', 'White with a bold black, red and gold chevron meeting in small diamonds at the centre. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 20, 12, 17, 20, 21, 13),
('dortmund-home-2627', 1, 3, 'Borussia Dortmund Home Jersey', 'Borussia Dortmund', 'club', 'Home', '26/27', 'Bright yellow with a faint tonal pattern, black side panels and black trim. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 0, 17, 22, 25, 18, 10),
('atletico-home-2627', 1, 3, 'Atletico Madrid Home Jersey', 'Atletico Madrid', 'club', 'Home', '26/27', 'Red and white stripes with a deep blue collar and cuffs. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 1, 14, 19, 22, 15, 7),
('tottenham-home-2627', 1, 3, 'Tottenham Hotspur Home Jersey', 'Tottenham', 'club', 'Home', '26/27', 'Clean white with navy details and slim navy lines at the sides. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 2, 11, 16, 27, 20, 12),
('napoli-home-2627', 1, 3, 'Napoli Home Jersey', 'Napoli', 'club', 'Home', '26/27', 'Azure blue in a clean, classic cut with soft gold details. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 3, 16, 21, 24, 17, 9),
('roma-home-2627', 1, 3, 'Roma Home Jersey', 'Roma', 'club', 'Home', '26/27', 'Rich red with darker maroon sleeves and golden orange trim. A KICKZONE design inspired by the season’s colours.', 109.99, NULL, 'New', 4, 13, 18, 21, 14, 14),
('ajax-home-2627', 1, 3, 'Ajax Home Jersey', 'Ajax', 'club', 'Home', '26/27', 'White with the famous wide red band down the centre and red shoulder piping. A KICKZONE design inspired by the season’s colours.', 104.99, NULL, 'New', 5, 10, 23, 26, 19, 11),
('benfica-home-2627', 1, 3, 'Benfica Home Jersey', 'Benfica', 'club', 'Home', '26/27', 'Bold red with a white collar and white shoulder piping. A KICKZONE design inspired by the season’s colours.', 104.99, NULL, 'New', 6, 0, 20, 23, 16, 8),
('porto-home-2627', 1, 3, 'Porto Home Jersey', 'Porto', 'club', 'Home', '26/27', 'Two broad blue stripes on white with blue sleeves and white cuffs. A KICKZONE design inspired by the season’s colours.', 104.99, NULL, 'New', 7, 12, 17, 20, 21, 13),
('celtic-home-2627', 1, 3, 'Celtic Home Jersey', 'Celtic', 'club', 'Home', '26/27', 'Green and white hoops with a white collar and gold details. A KICKZONE design inspired by the season’s colours.', 104.99, NULL, 'New', 8, 17, 22, 25, 18, 2),
('marseille-home-2627', 1, 3, 'Marseille Home Jersey', 'Marseille', 'club', 'Home', '26/27', 'Pure white with sky blue marks and dark green trim edged in gold. A KICKZONE design inspired by the season’s colours.', 104.99, NULL, 'New', 9, 14, 19, 22, 15, 7),
('boca-home-2627', 1, 3, 'Boca Juniors Home Jersey', 'Boca Juniors', 'club', 'Home', '26/27', 'Deep blue with the famous wide yellow band across the chest. A KICKZONE design inspired by the season’s colours.', 104.99, NULL, 'New', 10, 11, 16, 27, 20, 12),
('intermiami-home-2627', 1, 3, 'Inter Miami Home Jersey', 'Inter Miami', 'club', 'Home', '26/27', 'Soft pink with wide tonal stripes and black details. A KICKZONE design inspired by the season’s colours.', 104.99, NULL, 'New', 11, 16, 21, 24, 17, 9);

DELETE n FROM new_jerseys n JOIN products p ON p.main_image = CONCAT('uploads/products/', n.slug, '.webp');

INSERT INTO products (category_id, product_name, club_name, team_type, kit_type, season, description, price, sale_price, main_image, badge, created_at)
SELECT category_id, product_name, club_name, team_type, kit_type, season, description, price, sale_price,
       CONCAT('uploads/products/', slug, '.webp'), badge, NOW() - INTERVAL age_hours HOUR
FROM new_jerseys ORDER BY age_hours DESC;

INSERT INTO product_categories (product_id, category_id)
SELECT p.id, IF(k.main, n.category_id, n.kit_category)
FROM new_jerseys n JOIN products p ON p.main_image = CONCAT('uploads/products/', n.slug, '.webp')
CROSS JOIN (SELECT 1 AS main UNION ALL SELECT 0) k;

INSERT INTO product_images (product_id, image_path)
SELECT p.id, CONCAT('uploads/products/', n.slug, i.suffix)
FROM new_jerseys n JOIN products p ON p.main_image = CONCAT('uploads/products/', n.slug, '.webp')
CROSS JOIN (SELECT '-back.webp' AS suffix UNION ALL SELECT '-detail.webp') i
ORDER BY p.id, i.suffix;

INSERT INTO product_sizes (product_id, size, stock_quantity)
SELECT p.id, z.size, CASE z.size WHEN 'S' THEN n.s WHEN 'M' THEN n.m WHEN 'L' THEN n.l WHEN 'XL' THEN n.xl ELSE n.xxl END
FROM new_jerseys n JOIN products p ON p.main_image = CONCAT('uploads/products/', n.slug, '.webp')
CROSS JOIN (SELECT 'S' AS size UNION ALL SELECT 'M' UNION ALL SELECT 'L' UNION ALL SELECT 'XL' UNION ALL SELECT 'XXL') z;

DROP TEMPORARY TABLE new_jerseys;
