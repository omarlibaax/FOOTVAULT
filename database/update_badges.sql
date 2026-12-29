-- KICKZONE: for shops installed before 29 December 2026. Import in phpMyAdmin.
-- Clears the badges that were typed on almost every product. The shop now works them out itself:
-- the discount, New for the latest products and Bestseller for the most sold. Nothing else changes.
USE kickzone_db;
UPDATE products SET badge = NULL WHERE badge IS NOT NULL;
