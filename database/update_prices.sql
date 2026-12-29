-- KICKZONE: new prices only. Import in phpMyAdmin on a shop that already works.
-- Changes price, sale price and the Sale badge. Orders, accounts, stock and pictures stay as they are.
-- Safe to run again.
USE kickzone_db;
START TRANSACTION;

UPDATE products SET price = 2.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-SOC-102', 'KZ-SOC-104', 'KZ-SOC-201');

UPDATE products SET price = 3.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-SOC-001', 'KZ-SOC-103', 'KZ-SOC-203');

UPDATE products SET price = 4.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-PRO-001', 'KZ-PRO-101', 'KZ-PRO-201', 'KZ-PRO-202', 'KZ-PRO-203', 'KZ-PRO-204',
  'KZ-PRO-205', 'KZ-PRO-206', 'KZ-SOC-002', 'KZ-SOC-105', 'KZ-SOC-202', 'KZ-SOC-204');

UPDATE products SET price = 5.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BAL-001', 'KZ-BAL-002', 'KZ-BAL-003', 'KZ-BAL-004', 'KZ-BAL-005', 'KZ-BAL-006',
  'KZ-BAL-007', 'KZ-BAL-008', 'KZ-BAL-009', 'KZ-BAL-010', 'KZ-BAL-011', 'KZ-BAL-012',
  'KZ-BAL-013', 'KZ-BAL-014', 'KZ-BAL-015', 'KZ-BAL-016', 'KZ-BAL-017', 'KZ-BAL-018',
  'KZ-BAL-019', 'KZ-BAL-101', 'KZ-BAL-102', 'KZ-BAL-103', 'KZ-BAL-104', 'KZ-BAL-105',
  'KZ-SOC-101', 'KZ-SOC-106', 'KZ-SOC-107', 'KZ-SOC-108', 'KZ-SOC-205');

UPDATE products SET price = 6.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BAG-004', 'KZ-BAG-101', 'KZ-TRN-001', 'KZ-TRN-102');

UPDATE products SET price = 7.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BAG-001', 'KZ-BAG-002');

UPDATE products SET price = 8.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BAG-003', 'KZ-BAG-102', 'KZ-TRN-106');

UPDATE products SET price = 9.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-GLV-001', 'KZ-GLV-002', 'KZ-GLV-003', 'KZ-GLV-101', 'KZ-GLV-102', 'KZ-GLV-201',
  'KZ-GLV-202', 'KZ-REF-006', 'KZ-REF-104', 'KZ-SPW-101', 'KZ-SPW-201', 'KZ-SPW-202',
  'KZ-SPW-203', 'KZ-TRN-105');

UPDATE products SET price = 10.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-REF-002', 'KZ-REF-102', 'KZ-REF-107', 'KZ-REF-108', 'KZ-REF-110');

UPDATE products SET price = 11.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-REF-001', 'KZ-REF-101', 'KZ-REF-103', 'KZ-TRN-107');

UPDATE products SET price = 12.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-REF-003', 'KZ-REF-004', 'KZ-REF-005', 'KZ-REF-109', 'KZ-TRN-101');

UPDATE products SET price = 13.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-REF-008', 'KZ-REF-105', 'KZ-REF-106', 'KZ-REF-112');

UPDATE products SET price = 14.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-J26-ATH-H', 'KZ-J26-ATM-H', 'KZ-J26-NEW-H', 'KZ-J27-ACM-A', 'KZ-J27-ACM-H', 'KZ-J27-AJA-A',
  'KZ-J27-AJA-H', 'KZ-J27-ARS-A', 'KZ-J27-ARS-H', 'KZ-J27-ARS-T', 'KZ-J27-ATH-A', 'KZ-J27-ATH-H',
  'KZ-J27-ATM-A', 'KZ-J27-ATM-H', 'KZ-J27-AVL-A', 'KZ-J27-AVL-H', 'KZ-J27-AVL-T', 'KZ-J27-B04-A',
  'KZ-J27-B04-H', 'KZ-J27-BAR-A', 'KZ-J27-BAR-H', 'KZ-J27-BAR-T', 'KZ-J27-BAY-A', 'KZ-J27-BAY-H',
  'KZ-J27-BEN-A', 'KZ-J27-BEN-H', 'KZ-J27-BVB-A', 'KZ-J27-BVB-H', 'KZ-J27-CHE-A', 'KZ-J27-CHE-H',
  'KZ-J27-EVE-A', 'KZ-J27-EVE-H', 'KZ-J27-INT-A', 'KZ-J27-INT-H', 'KZ-J27-JUV-A', 'KZ-J27-JUV-H',
  'KZ-J27-LIV-A', 'KZ-J27-LIV-G', 'KZ-J27-LIV-H', 'KZ-J27-MCI-A', 'KZ-J27-MCI-H', 'KZ-J27-MUN-A',
  'KZ-J27-MUN-H', 'KZ-J27-NAP-A', 'KZ-J27-NAP-H', 'KZ-J27-NEW-A', 'KZ-J27-NEW-H', 'KZ-J27-NEW-T',
  'KZ-J27-PSG-A', 'KZ-J27-PSG-H', 'KZ-J27-RBL-A', 'KZ-J27-RBL-H', 'KZ-J27-RMA-A', 'KZ-J27-RMA-H',
  'KZ-J27-RMA-T', 'KZ-J27-ROM-A', 'KZ-J27-ROM-H', 'KZ-J27-SEV-A', 'KZ-J27-SEV-H', 'KZ-J27-SGE-A',
  'KZ-J27-SGE-H', 'KZ-J27-TOT-A', 'KZ-J27-TOT-H', 'KZ-J27-TOT-T', 'KZ-J27-WHU-A', 'KZ-J27-WHU-H',
  'KZ-JER-0001', 'KZ-JER-0002', 'KZ-JER-0003', 'KZ-JER-0004', 'KZ-JER-0006', 'KZ-JER-0009',
  'KZ-JER-0010', 'KZ-JER-0011', 'KZ-JER-0012', 'KZ-JER-0013', 'KZ-JER-0014', 'KZ-JER-0017',
  'KZ-JER-0018', 'KZ-JER-0019', 'KZ-JER-0020', 'KZ-JER-0021', 'KZ-JER-0022', 'KZ-JER-0023',
  'KZ-JER-0024', 'KZ-JER-0025', 'KZ-JER-0026', 'KZ-JER-0027', 'KZ-JER-0028', 'KZ-JER-0029',
  'KZ-JER-0030', 'KZ-JER-0031', 'KZ-JER-0032', 'KZ-JER-0034', 'KZ-JER-0035', 'KZ-JER-0036',
  'KZ-JER-0037', 'KZ-JER-0038', 'KZ-JER-0039', 'KZ-JER-0040', 'KZ-JER-0041', 'KZ-JER-0044',
  'KZ-JER-0045', 'KZ-JER-0046', 'KZ-JER-0047', 'KZ-JER-0048', 'KZ-JER-0049', 'KZ-JER-0050',
  'KZ-JER-0051', 'KZ-JER-0052', 'KZ-JER-0053', 'KZ-JER-0054', 'KZ-JER-0055', 'KZ-JER-0060',
  'KZ-JER-0061', 'KZ-JER-0062', 'KZ-JER-0063', 'KZ-JER-0064', 'KZ-JER-0065', 'KZ-JER-0066',
  'KZ-JER-0067', 'KZ-JER-0068', 'KZ-JER-0069', 'KZ-JER-0070', 'KZ-JER-0071', 'KZ-JER-0072',
  'KZ-JER-0073', 'KZ-JER-0074', 'KZ-JER-0075', 'KZ-JER-0076', 'KZ-REF-007', 'KZ-REF-009',
  'KZ-REF-111', 'KZ-TRN-103', 'KZ-TRN-104');

UPDATE products SET price = 19.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-004', 'KZ-BOT-119', 'KZ-J26-SOM-A', 'KZ-J27-ARG-A', 'KZ-J27-ARG-H', 'KZ-J27-BEL-A',
  'KZ-J27-BEL-H', 'KZ-J27-BRA-A', 'KZ-J27-BRA-H', 'KZ-J27-CIV-A', 'KZ-J27-CIV-H', 'KZ-J27-CMR-A',
  'KZ-J27-CMR-H', 'KZ-J27-COL-A', 'KZ-J27-COL-H', 'KZ-J27-CRO-A', 'KZ-J27-CRO-H', 'KZ-J27-EGY-A',
  'KZ-J27-EGY-H', 'KZ-J27-ENG-A', 'KZ-J27-ENG-H', 'KZ-J27-ESP-A', 'KZ-J27-ESP-H', 'KZ-J27-FRA-A',
  'KZ-J27-FRA-H', 'KZ-J27-GER-A', 'KZ-J27-GER-H', 'KZ-J27-GHA-A', 'KZ-J27-GHA-H', 'KZ-J27-ITA-A',
  'KZ-J27-ITA-H', 'KZ-J27-MAR-A', 'KZ-J27-MAR-H', 'KZ-J27-MEX-A', 'KZ-J27-MEX-H', 'KZ-J27-NED-A',
  'KZ-J27-NED-H', 'KZ-J27-NGA-A', 'KZ-J27-NGA-H', 'KZ-J27-POR-A', 'KZ-J27-POR-H', 'KZ-J27-RSA-A',
  'KZ-J27-RSA-H', 'KZ-J27-SEN-A', 'KZ-J27-SEN-H', 'KZ-J27-SOM-A', 'KZ-J27-SOM-H', 'KZ-J27-URU-A',
  'KZ-J27-URU-H', 'KZ-J27-USA-A', 'KZ-J27-USA-H', 'KZ-JER-0005', 'KZ-JER-0007', 'KZ-JER-0008',
  'KZ-JER-0015', 'KZ-JER-0016', 'KZ-JER-0033', 'KZ-JER-0042', 'KZ-JER-0043', 'KZ-JER-0056',
  'KZ-JER-0057', 'KZ-JER-0058', 'KZ-JER-0059');

UPDATE products SET price = 20.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-020', 'KZ-BOT-113', 'KZ-BOT-117');

UPDATE products SET price = 21.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-019', 'KZ-BOT-021', 'KZ-BOT-109');

UPDATE products SET price = 22.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-002', 'KZ-BOT-012', 'KZ-BOT-026', 'KZ-BOT-116');

UPDATE products SET price = 23.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-018', 'KZ-BOT-022', 'KZ-BOT-115');

UPDATE products SET price = 24.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-005', 'KZ-BOT-007', 'KZ-BOT-008', 'KZ-BOT-009', 'KZ-BOT-016', 'KZ-BOT-017',
  'KZ-BOT-023', 'KZ-BOT-024', 'KZ-BOT-025');

UPDATE products SET price = 25.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-014', 'KZ-BOT-015', 'KZ-BOT-112', 'KZ-BOT-114');

UPDATE products SET price = 26.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-006', 'KZ-BOT-010', 'KZ-BOT-011', 'KZ-BOT-101', 'KZ-BOT-108', 'KZ-BOT-110',
  'KZ-BOT-111');

UPDATE products SET price = 27.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-003', 'KZ-BOT-106');

UPDATE products SET price = 28.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-001', 'KZ-BOT-013', 'KZ-BOT-103', 'KZ-BOT-105', 'KZ-BOT-107', 'KZ-BOT-120');

UPDATE products SET price = 29.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'KZ-BOT-102', 'KZ-BOT-104', 'KZ-BOT-118');

COMMIT;
