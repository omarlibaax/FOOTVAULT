-- Turns the jersey shop into a full football and sports store.
-- Adds columns and tables only: orders, customers and existing products are kept.
-- Safe to run more than once. Needs MariaDB 10.4+ (the version in XAMPP).
USE footvault_db;
SET NAMES utf8mb4;

-- ------------------------------------------------------------- products
ALTER TABLE products
  MODIFY club_name VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'club or national team, empty for equipment',
  MODIFY team_type ENUM('club','national') NULL,
  MODIFY kit_type  ENUM('Home','Away','Third','Training','Goalkeeper') NULL,
  MODIFY season    VARCHAR(10) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS brand        VARCHAR(60) NOT NULL DEFAULT '' AFTER product_name,
  ADD COLUMN IF NOT EXISTS product_type VARCHAR(40) NOT NULL DEFAULT 'Jersey' AFTER brand,
  ADD COLUMN IF NOT EXISTS model        VARCHAR(80) NOT NULL DEFAULT '' AFTER product_type,
  ADD COLUMN IF NOT EXISTS surface      ENUM('FG','AG','SG','TF','IC') NULL COMMENT 'boots only' AFTER model,
  ADD COLUMN IF NOT EXISTS league       VARCHAR(60) NOT NULL DEFAULT '' AFTER club_name,
  ADD COLUMN IF NOT EXISTS sku          VARCHAR(40) NULL AFTER id,
  ADD COLUMN IF NOT EXISTS status       ENUM('active','draft') NOT NULL DEFAULT 'active' COMMENT 'draft = hidden from customers';
ALTER TABLE products
  ADD UNIQUE INDEX IF NOT EXISTS uq_products_sku (sku),
  ADD INDEX IF NOT EXISTS idx_products_brand (brand),
  ADD INDEX IF NOT EXISTS idx_products_league (league),
  ADD INDEX IF NOT EXISTS idx_products_status (status, created_at);

UPDATE products SET sku = CONCAT('FV-JER-', LPAD(id, 4, '0')) WHERE sku IS NULL;
UPDATE products SET brand = 'KICKZONE' WHERE brand = '' AND description LIKE '%A KICKZONE design%';
UPDATE products SET league = CASE
    WHEN club_name IN ('Man United','Man City','Liverpool','Arsenal','Chelsea','Tottenham','Newcastle','Aston Villa','Everton','West Ham') THEN 'Premier League'
    WHEN club_name IN ('Real Madrid','Barcelona','Atletico Madrid','Atlético Madrid','Sevilla','Athletic Club') THEN 'La Liga'
    WHEN club_name IN ('Juventus','AC Milan','Inter Milan','Napoli','AS Roma','Roma') THEN 'Serie A'
    WHEN club_name IN ('Bayern Munich','Borussia Dortmund','Bayer Leverkusen','RB Leipzig','Eintracht Frankfurt') THEN 'Bundesliga'
    WHEN club_name = 'PSG' THEN 'Ligue 1'
    WHEN club_name = 'Ajax' THEN 'Eredivisie'
    WHEN club_name = 'Benfica' THEN 'Primeira Liga'
    WHEN team_type = 'national' THEN 'National teams'
    ELSE 'Other clubs' END
WHERE league = '';

-- ------------------------------------------------------ sizes and colors
-- Sizes are free text now: S-XXL, boot sizes such as "EU 42", or "One size".
ALTER TABLE product_sizes
  MODIFY size VARCHAR(20) NOT NULL,
  ADD COLUMN IF NOT EXISTS color VARCHAR(40) NOT NULL DEFAULT '' AFTER product_id;
ALTER TABLE product_sizes
  ADD UNIQUE INDEX IF NOT EXISTS uq_product_variant (product_id, color, size),
  DROP INDEX IF EXISTS uq_product_size;

ALTER TABLE cart_items
  MODIFY size VARCHAR(20) NOT NULL,
  ADD COLUMN IF NOT EXISTS color VARCHAR(40) NOT NULL DEFAULT '' AFTER product_id;
ALTER TABLE cart_items
  ADD UNIQUE INDEX IF NOT EXISTS uq_cart_variant (cart_id, product_id, color, size),
  DROP INDEX IF EXISTS uq_cart_line;

ALTER TABLE order_items
  MODIFY size VARCHAR(20) NOT NULL,
  ADD COLUMN IF NOT EXISTS color VARCHAR(40) NOT NULL DEFAULT '' AFTER product_name;

-- ------------------------------------------------- wishlist and reviews
CREATE TABLE IF NOT EXISTS wishlist_items (
  user_id    INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  KEY idx_wishlist_product (product_id),
  CONSTRAINT fk_wishlist_user    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_reviews (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  user_id    INT UNSIGNED NOT NULL,
  rating     TINYINT UNSIGNED NOT NULL,
  comment    VARCHAR(1000) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_review (product_id, user_id),
  KEY idx_reviews_user (user_id),
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_user    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  CONSTRAINT chk_review_rating  CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

-- Who took a photo and under which licence. Shown under the photo on the product page.
CREATE TABLE IF NOT EXISTS image_credits (
  image_path  VARCHAR(255) NOT NULL PRIMARY KEY,
  title       VARCHAR(255) NOT NULL DEFAULT '',
  author      VARCHAR(160) NOT NULL DEFAULT '',
  license     VARCHAR(60)  NOT NULL,
  license_url VARCHAR(255) NOT NULL DEFAULT '',
  source_url  VARCHAR(500) NOT NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------- categories
INSERT IGNORE INTO categories (category_name, description) VALUES
('Goalkeeper Jerseys',   'Goalkeeper shirts for clubs and national teams.'),
('Football Boots',       'Boots and cleats for every playing surface.'),
('Football Socks',       'Match, grip, compression and training socks.'),
('Referee Equipment',    'Shirts, cards, whistles, flags and everything a match official needs.'),
('Footballs',            'Match and training balls.'),
('Goalkeeper Gloves',    'Gloves for goalkeepers.'),
('Training Equipment',   'Cones, bibs, pumps and other training gear.'),
('Protection',           'Shin guards and other protective gear.'),
('Bags & Bottles',       'Sports bags, backpacks and water bottles.'),
('Sportswear',           'Training shirts, tracksuits, shorts and compression wear.'),
('Fitness Accessories',  'Gym gloves and home training accessories.');
