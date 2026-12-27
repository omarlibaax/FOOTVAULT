-- Adds these jerseys to an existing shop without touching orders, customers or other products.
-- A new install does not need this file: footvault_db.sql already includes them.
USE footvault_db;
SET NAMES utf8mb4;

-- 55 FOOTVAULT designs, seasons 20/21 to 26/27.
-- Safe to run more than once: jerseys that are already in the shop are skipped.
CREATE TEMPORARY TABLE new_jerseys (
  slug VARCHAR(60) PRIMARY KEY, category_id INT, kit_category INT, product_name VARCHAR(160), club_name VARCHAR(80),
  team_type VARCHAR(10), kit_type VARCHAR(10), season VARCHAR(10), description TEXT, price DECIMAL(10,2), sale_price DECIMAL(10,2),
  badge VARCHAR(12), age_hours INT, s INT, m INT, l INT, xl INT, xxl INT
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO new_jerseys VALUES
('realmadrid-home-2627', 1, 3, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '26/27', 'White with raspberry shoulder stripes and dark green collar and cuffs. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, 'New', 21, 10, 23, 26, 19, 11),
('realmadrid-away-2627', 1, 4, 'Real Madrid Away Jersey', 'Real Madrid', 'club', 'Away', '26/27', 'Deep forest green with cream shoulder stripes and a cream collar. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, 'New', 22, 15, 20, 23, 16, 8),
('realmadrid-third-2627', 1, 5, 'Real Madrid Third Jersey', 'Real Madrid', 'club', 'Third', '26/27', 'Rich raspberry with a cream collar and slim shoulder stripes. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, NULL, 23, 12, 17, 20, 21, 13),
('liverpool-home-2627', 1, 3, 'Liverpool Home Jersey', 'Liverpool', 'club', 'Home', '26/27', 'Dark red with a scattered line pattern in cream and shoulder stripes to match. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, 'New', 24, 17, 22, 25, 18, 10),
('arsenal-home-2627', 1, 3, 'Arsenal Home Jersey', 'Arsenal', 'club', 'Home', '26/27', 'Bright red body with white sleeves and red shoulder stripes. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, 'New', 25, 0, 19, 22, 15, 7),
('arsenal-away-2627', 1, 4, 'Arsenal Away Jersey', 'Arsenal', 'club', 'Away', '26/27', 'Navy with yellow stripes on the shoulders, red trim and a quiet wave pattern. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, 'New', 26, 11, 16, 27, 20, 12),
('barcelona-home-2627', 1, 3, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '26/27', 'Garnet and blue stripes in mixed widths with a darker blue centre. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 27, 16, 21, 24, 17, 9),
('barcelona-away-2627', 1, 4, 'Barcelona Away Jersey', 'Barcelona', 'club', 'Away', '26/27', 'Near-black fading into deep violet at the hem, with gold details. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, NULL, 28, 13, 18, 21, 14, 2),
('manutd-home-2627', 1, 3, 'Manchester United Home Jersey', 'Man United', 'club', 'Home', '26/27', 'Classic red with a white-edged collar and white shoulder stripes. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, 'New', 29, 10, 23, 26, 19, 11),
('manutd-away-2627', 1, 4, 'Manchester United Away Jersey', 'Man United', 'club', 'Away', '26/27', 'Royal blue with fine tonal pinstripes and red shoulder stripes. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, NULL, 30, 15, 20, 23, 16, 8),
('chelsea-home-2627', 1, 3, 'Chelsea Home Jersey', 'Chelsea', 'club', 'Home', '26/27', 'Deep royal blue with gold details. Clean, simple and classic. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, NULL, 31, 12, 17, 20, 21, 13),
('juventus-home-2627', 1, 3, 'Juventus Home Jersey', 'Juventus', 'club', 'Home', '26/27', 'Black and white stripes with black shoulder lines and gold details. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, NULL, 32, 17, 22, 25, 18, 10),
('spain-home-2627', 2, 3, 'Spain Home Jersey', 'Spain', 'national', 'Home', '26/27', 'Warm red with yellow pinstripes, navy sleeves and a navy collar. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'Bestseller', 33, 14, 19, 22, 15, 7),
('norway-home-2627', 2, 3, 'Norway Home Jersey', 'Norway', 'national', 'Home', '26/27', 'Red with a bold navy and white cross across the chest. A FOOTVAULT design inspired by the season’s colours.', 104.99, NULL, 'New', 34, 0, 16, 27, 20, 12),
('barcelona-home-2526', 1, 3, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '25/26', 'Blue and garnet stripes that melt into each other from side to side. A FOOTVAULT design inspired by the season’s colours.', 99.99, NULL, NULL, 3600, 16, 21, 24, 17, 9),
('liverpool-home-2526', 1, 3, 'Liverpool Home Jersey', 'Liverpool', 'club', 'Home', '25/26', 'Strawberry red with white collar, cuffs and shoulder stripes. A FOOTVAULT design inspired by the season’s colours.', 99.99, NULL, 'Bestseller', 3601, 13, 18, 21, 14, 14),
('realmadrid-home-2526', 1, 3, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '25/26', 'White with gold piping down both sides and black shoulder stripes. A FOOTVAULT design inspired by the season’s colours.', 99.99, NULL, NULL, 3602, 10, 23, 26, 19, 11),
('manutd-home-2526', 1, 3, 'Manchester United Home Jersey', 'Man United', 'club', 'Home', '25/26', 'Red body with a faded abstract pattern on black-trimmed sleeves. A FOOTVAULT design inspired by the season’s colours.', 99.99, 79.99, 'Sale', 3603, 15, 20, 23, 16, 8),
('realmadrid-home-2324', 1, 3, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '23/24', 'White with navy and gold lines around the collar and shoulders. A FOOTVAULT design inspired by the season’s colours.', 89.99, 69.99, 'Sale', 9600, 12, 17, 20, 21, 2),
('arsenal-home-2324', 1, 3, 'Arsenal Home Jersey', 'Arsenal', 'club', 'Home', '23/24', 'Red with white sleeves and gold piping down the front. A FOOTVAULT design inspired by the season’s colours.', 89.99, NULL, NULL, 9601, 17, 22, 25, 18, 10),
('bayern-home-2324', 1, 3, 'Bayern Munich Home Jersey', 'Bayern Munich', 'club', 'Home', '23/24', 'White body with bright red sleeves and red trim. A FOOTVAULT design inspired by the season’s colours.', 89.99, NULL, NULL, 9602, 14, 19, 22, 15, 7),
('mancity-home-2324', 1, 3, 'Manchester City Home Jersey', 'Man City', 'club', 'Home', '23/24', 'Sky blue with a soft wave pattern and a white collar. A FOOTVAULT design inspired by the season’s colours.', 89.99, 64.99, 'Sale', 9603, 11, 16, 27, 20, 12),
('argentina-home-2223', 2, 3, 'Argentina Home Jersey', 'Argentina', 'national', 'Home', '22/23', 'Sky blue and white stripes with gold details, in the style of a winning year. A FOOTVAULT design inspired by the season’s colours.', 94.99, NULL, 'Bestseller', 19200, 0, 21, 24, 17, 9),
('barcelona-home-2223', 1, 3, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '22/23', 'Blue and garnet stripes under a deep navy yoke. A FOOTVAULT design inspired by the season’s colours.', 84.99, NULL, NULL, 19201, 13, 18, 21, 14, 14),
('arsenal-home-2223', 1, 3, 'Arsenal Home Jersey', 'Arsenal', 'club', 'Home', '22/23', 'Red body and white sleeves with navy accents. A FOOTVAULT design inspired by the season’s colours.', 84.99, NULL, NULL, 19202, 10, 23, 26, 19, 11),
('liverpool-away-2223', 1, 4, 'Liverpool Away Jersey', 'Liverpool', 'club', 'Away', '22/23', 'White with swirling lines in teal and red. A FOOTVAULT design inspired by the season’s colours.', 84.99, 59.99, 'Sale', 19203, 15, 20, 23, 16, 8),
('manutd-home-2122', 1, 3, 'Manchester United Home Jersey', 'Man United', 'club', 'Home', '21/22', 'Plain, bold red with a white collar and white cuffs. A FOOTVAULT design inspired by the season’s colours.', 79.99, NULL, NULL, 27600, 12, 17, 20, 21, 13),
('realmadrid-home-2122', 1, 3, 'Real Madrid Home Jersey', 'Real Madrid', 'club', 'Home', '21/22', 'White with blue shoulder stripes and a touch of orange at the cuffs. A FOOTVAULT design inspired by the season’s colours.', 79.99, 59.99, 'Sale', 27601, 17, 22, 25, 18, 10),
('chelsea-home-2122', 1, 3, 'Chelsea Home Jersey', 'Chelsea', 'club', 'Home', '21/22', 'Royal blue with an all-over zigzag pattern and yellow trim. A FOOTVAULT design inspired by the season’s colours.', 79.99, NULL, NULL, 27602, 14, 19, 22, 15, 7),
('bayern-home-2122', 1, 3, 'Bayern Munich Home Jersey', 'Bayern Munich', 'club', 'Home', '21/22', 'Two shades of red in wide bands with white shoulder stripes. A FOOTVAULT design inspired by the season’s colours.', 79.99, NULL, NULL, 27603, 11, 16, 27, 20, 2),
('liverpool-home-2021', 1, 3, 'Liverpool Home Jersey', 'Liverpool', 'club', 'Home', '20/21', 'Bright red with teal and white trim at the collar and cuffs. A FOOTVAULT design inspired by the season’s colours.', 74.99, NULL, NULL, 36000, 16, 21, 24, 17, 9),
('barcelona-home-2021', 1, 3, 'Barcelona Home Jersey', 'Barcelona', 'club', 'Home', '20/21', 'Blue and garnet stripes divided by thin yellow lines. A FOOTVAULT design inspired by the season’s colours.', 74.99, 54.99, 'Sale', 36001, 0, 18, 21, 14, 14),
('realmadrid-away-2021', 1, 4, 'Real Madrid Away Jersey', 'Real Madrid', 'club', 'Away', '20/21', 'Soft pink with navy shoulder stripes and navy details. A FOOTVAULT design inspired by the season’s colours.', 74.99, NULL, NULL, 36002, 10, 23, 26, 19, 11),
('arsenal-away-2021', 1, 4, 'Arsenal Away Jersey', 'Arsenal', 'club', 'Away', '20/21', 'White with a burgundy marble line pattern and burgundy trim. A FOOTVAULT design inspired by the season’s colours.', 74.99, 49.99, 'Sale', 36003, 15, 20, 23, 16, 8),
('acmilan-home-2627', 1, 3, 'AC Milan Home Jersey', 'AC Milan', 'club', 'Home', '26/27', 'Wide red and black stripes with black sleeves and a red-edged finish. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 12, 12, 17, 20, 21, 13),
('intermilan-home-2627', 1, 3, 'Inter Milan Home Jersey', 'Inter Milan', 'club', 'Home', '26/27', 'Black and bright blue stripes with zigzag edges and gold details. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 13, 17, 22, 25, 18, 10),
('bayern-home-2627', 1, 3, 'Bayern Munich Home Jersey', 'Bayern Munich', 'club', 'Home', '26/27', 'Red on red pinstripes with a white collar, white cuffs and white shoulder piping. A FOOTVAULT design inspired by the season’s colours.', 114.99, NULL, 'New', 14, 14, 19, 22, 15, 7),
('mancity-home-2627', 1, 3, 'Manchester City Home Jersey', 'Man City', 'club', 'Home', '26/27', 'Sky blue that is deeper at the shoulders and fades lighter towards the hem, with white trim. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 15, 11, 16, 27, 20, 12),
('psg-home-2627', 1, 3, 'Paris Saint-Germain Home Jersey', 'PSG', 'club', 'Home', '26/27', 'Royal blue with a wide red centre stripe framed in white. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 16, 16, 21, 24, 17, 9),
('argentina-home-2627', 2, 3, 'Argentina Home Jersey', 'Argentina', 'national', 'Home', '26/27', 'White with sky blue stripes that shift from light to dark, navy trim and gold details. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 17, 13, 18, 21, 14, 14),
('brazil-home-2627', 2, 3, 'Brazil Home Jersey', 'Brazil', 'national', 'Home', '26/27', 'Canary yellow with a dark green collar and cuffs, and green lines down the sides. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 18, 0, 23, 26, 19, 2),
('france-home-2627', 2, 3, 'France Home Jersey', 'France', 'national', 'Home', '26/27', 'Royal blue under a navy diagonal pattern, with a white collar and copper details. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 19, 15, 20, 23, 16, 8),
('germany-home-2627', 2, 3, 'Germany Home Jersey', 'Germany', 'national', 'Home', '26/27', 'White with a bold black, red and gold chevron meeting in small diamonds at the centre. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 20, 12, 17, 20, 21, 13),
('dortmund-home-2627', 1, 3, 'Borussia Dortmund Home Jersey', 'Borussia Dortmund', 'club', 'Home', '26/27', 'Bright yellow with a faint tonal pattern, black side panels and black trim. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 0, 17, 22, 25, 18, 10),
('atletico-home-2627', 1, 3, 'Atletico Madrid Home Jersey', 'Atletico Madrid', 'club', 'Home', '26/27', 'Red and white stripes with a deep blue collar and cuffs. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 1, 14, 19, 22, 15, 7),
('tottenham-home-2627', 1, 3, 'Tottenham Hotspur Home Jersey', 'Tottenham', 'club', 'Home', '26/27', 'Clean white with navy details and slim navy lines at the sides. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 2, 11, 16, 27, 20, 12),
('napoli-home-2627', 1, 3, 'Napoli Home Jersey', 'Napoli', 'club', 'Home', '26/27', 'Azure blue in a clean, classic cut with soft gold details. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 3, 16, 21, 24, 17, 9),
('roma-home-2627', 1, 3, 'Roma Home Jersey', 'Roma', 'club', 'Home', '26/27', 'Rich red with darker maroon sleeves and golden orange trim. A FOOTVAULT design inspired by the season’s colours.', 109.99, NULL, 'New', 4, 13, 18, 21, 14, 14),
('ajax-home-2627', 1, 3, 'Ajax Home Jersey', 'Ajax', 'club', 'Home', '26/27', 'White with the famous wide red band down the centre and red shoulder piping. A FOOTVAULT design inspired by the season’s colours.', 104.99, NULL, 'New', 5, 10, 23, 26, 19, 11),
('benfica-home-2627', 1, 3, 'Benfica Home Jersey', 'Benfica', 'club', 'Home', '26/27', 'Bold red with a white collar and white shoulder piping. A FOOTVAULT design inspired by the season’s colours.', 104.99, NULL, 'New', 6, 0, 20, 23, 16, 8),
('porto-home-2627', 1, 3, 'Porto Home Jersey', 'Porto', 'club', 'Home', '26/27', 'Two broad blue stripes on white with blue sleeves and white cuffs. A FOOTVAULT design inspired by the season’s colours.', 104.99, NULL, 'New', 7, 12, 17, 20, 21, 13),
('celtic-home-2627', 1, 3, 'Celtic Home Jersey', 'Celtic', 'club', 'Home', '26/27', 'Green and white hoops with a white collar and gold details. A FOOTVAULT design inspired by the season’s colours.', 104.99, NULL, 'New', 8, 17, 22, 25, 18, 2),
('marseille-home-2627', 1, 3, 'Marseille Home Jersey', 'Marseille', 'club', 'Home', '26/27', 'Pure white with sky blue marks and dark green trim edged in gold. A FOOTVAULT design inspired by the season’s colours.', 104.99, NULL, 'New', 9, 14, 19, 22, 15, 7),
('boca-home-2627', 1, 3, 'Boca Juniors Home Jersey', 'Boca Juniors', 'club', 'Home', '26/27', 'Deep blue with the famous wide yellow band across the chest. A FOOTVAULT design inspired by the season’s colours.', 104.99, NULL, 'New', 10, 11, 16, 27, 20, 12),
('intermiami-home-2627', 1, 3, 'Inter Miami Home Jersey', 'Inter Miami', 'club', 'Home', '26/27', 'Soft pink with wide tonal stripes and black details. A FOOTVAULT design inspired by the season’s colours.', 104.99, NULL, 'New', 11, 16, 21, 24, 17, 9);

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
