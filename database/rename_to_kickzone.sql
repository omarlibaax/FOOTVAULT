-- KICKZONE: for shops installed while the project was still called FOOTVAULT. Import once in phpMyAdmin.
-- Moves every table from footvault_db to kickzone_db and changes the FV codes to KZ. Orders, customers, stock and
-- prices stay. The two test accounts then sign in with @kickzone.test. Passwords do not change.
-- New installs do not need this file. Afterwards footvault_db is empty and can be deleted.
CREATE DATABASE IF NOT EXISTS kickzone_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
RENAME TABLE
  footvault_db.users TO kickzone_db.users,
  footvault_db.categories TO kickzone_db.categories,
  footvault_db.products TO kickzone_db.products,
  footvault_db.product_categories TO kickzone_db.product_categories,
  footvault_db.product_images TO kickzone_db.product_images,
  footvault_db.product_sizes TO kickzone_db.product_sizes,
  footvault_db.product_reviews TO kickzone_db.product_reviews,
  footvault_db.image_credits TO kickzone_db.image_credits,
  footvault_db.carts TO kickzone_db.carts,
  footvault_db.cart_items TO kickzone_db.cart_items,
  footvault_db.wishlist_items TO kickzone_db.wishlist_items,
  footvault_db.orders TO kickzone_db.orders,
  footvault_db.order_items TO kickzone_db.order_items,
  footvault_db.order_status_history TO kickzone_db.order_status_history,
  footvault_db.payments TO kickzone_db.payments,
  footvault_db.notifications TO kickzone_db.notifications,
  footvault_db.auth_tokens TO kickzone_db.auth_tokens,
  footvault_db.login_attempts TO kickzone_db.login_attempts;

USE kickzone_db;
UPDATE products SET sku = CONCAT('KZ-', SUBSTRING(sku, 4)) WHERE sku LIKE 'FV-%';
UPDATE products SET main_image = REPLACE(main_image, 'uploads/products/fv-', 'uploads/products/kz-'),
                    hero_image = REPLACE(hero_image, 'uploads/products/fv-', 'uploads/products/kz-');
UPDATE product_images SET image_path = REPLACE(image_path, 'uploads/products/fv-', 'uploads/products/kz-');
UPDATE image_credits SET image_path = REPLACE(image_path, 'uploads/products/fv-', 'uploads/products/kz-');
UPDATE orders SET order_number = CONCAT('KZ-', SUBSTRING(order_number, 4)) WHERE order_number LIKE 'FV-%';
UPDATE notifications SET message = REPLACE(message, 'order FV-', 'order KZ-');
UPDATE notifications SET message = REPLACE(message, 'Order FV-', 'Order KZ-');
UPDATE users SET email = REPLACE(email, '@footvault.test', '@kickzone.test') WHERE email LIKE '%@footvault.test';
UPDATE orders SET customer_email = REPLACE(customer_email, '@footvault.test', '@kickzone.test') WHERE customer_email LIKE '%@footvault.test';
