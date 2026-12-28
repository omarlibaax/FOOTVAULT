-- KICKZONE: new prices only. Import in phpMyAdmin on a shop that already works.
-- Changes price, sale price and the Sale badge. Orders, accounts, stock and pictures stay as they are.
-- Safe to run again.
USE footvault_db;
START TRANSACTION;

UPDATE products SET price = 2.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-SOC-102', 'FV-SOC-104', 'FV-SOC-201');

UPDATE products SET price = 3.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-SOC-001', 'FV-SOC-103', 'FV-SOC-203');

UPDATE products SET price = 4.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-PRO-001', 'FV-PRO-101', 'FV-PRO-201', 'FV-PRO-202', 'FV-PRO-203', 'FV-PRO-204',
  'FV-PRO-205', 'FV-PRO-206', 'FV-SOC-002', 'FV-SOC-105', 'FV-SOC-202', 'FV-SOC-204');

UPDATE products SET price = 5.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BAL-001', 'FV-BAL-002', 'FV-BAL-003', 'FV-BAL-004', 'FV-BAL-005', 'FV-BAL-006',
  'FV-BAL-007', 'FV-BAL-008', 'FV-BAL-009', 'FV-BAL-010', 'FV-BAL-011', 'FV-BAL-012',
  'FV-BAL-013', 'FV-BAL-014', 'FV-BAL-015', 'FV-BAL-016', 'FV-BAL-017', 'FV-BAL-018',
  'FV-BAL-019', 'FV-BAL-101', 'FV-BAL-102', 'FV-BAL-103', 'FV-BAL-104', 'FV-BAL-105',
  'FV-SOC-101', 'FV-SOC-106', 'FV-SOC-107', 'FV-SOC-108', 'FV-SOC-205');

UPDATE products SET price = 6.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BAG-004', 'FV-BAG-101', 'FV-TRN-001', 'FV-TRN-102');

UPDATE products SET price = 7.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BAG-001', 'FV-BAG-002');

UPDATE products SET price = 8.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BAG-003', 'FV-BAG-102', 'FV-TRN-106');

UPDATE products SET price = 9.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-GLV-001', 'FV-GLV-002', 'FV-GLV-003', 'FV-GLV-101', 'FV-GLV-102', 'FV-GLV-201',
  'FV-GLV-202', 'FV-REF-006', 'FV-REF-104', 'FV-SPW-101', 'FV-SPW-201', 'FV-SPW-202',
  'FV-SPW-203', 'FV-TRN-105');

UPDATE products SET price = 10.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-REF-002', 'FV-REF-102', 'FV-REF-107', 'FV-REF-108', 'FV-REF-110');

UPDATE products SET price = 11.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-REF-001', 'FV-REF-101', 'FV-REF-103', 'FV-TRN-107');

UPDATE products SET price = 12.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-REF-003', 'FV-REF-004', 'FV-REF-005', 'FV-REF-109', 'FV-TRN-101');

UPDATE products SET price = 13.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-REF-008', 'FV-REF-105', 'FV-REF-106', 'FV-REF-112');

UPDATE products SET price = 14.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-J26-ATH-H', 'FV-J26-ATM-H', 'FV-J26-NEW-H', 'FV-J27-ACM-A', 'FV-J27-ACM-H', 'FV-J27-AJA-A',
  'FV-J27-AJA-H', 'FV-J27-ARS-A', 'FV-J27-ARS-H', 'FV-J27-ARS-T', 'FV-J27-ATH-A', 'FV-J27-ATH-H',
  'FV-J27-ATM-A', 'FV-J27-ATM-H', 'FV-J27-AVL-A', 'FV-J27-AVL-H', 'FV-J27-AVL-T', 'FV-J27-B04-A',
  'FV-J27-B04-H', 'FV-J27-BAR-A', 'FV-J27-BAR-H', 'FV-J27-BAR-T', 'FV-J27-BAY-A', 'FV-J27-BAY-H',
  'FV-J27-BEN-A', 'FV-J27-BEN-H', 'FV-J27-BVB-A', 'FV-J27-BVB-H', 'FV-J27-CHE-A', 'FV-J27-CHE-H',
  'FV-J27-EVE-A', 'FV-J27-EVE-H', 'FV-J27-INT-A', 'FV-J27-INT-H', 'FV-J27-JUV-A', 'FV-J27-JUV-H',
  'FV-J27-LIV-A', 'FV-J27-LIV-G', 'FV-J27-LIV-H', 'FV-J27-MCI-A', 'FV-J27-MCI-H', 'FV-J27-MUN-A',
  'FV-J27-MUN-H', 'FV-J27-NAP-A', 'FV-J27-NAP-H', 'FV-J27-NEW-A', 'FV-J27-NEW-H', 'FV-J27-NEW-T',
  'FV-J27-PSG-A', 'FV-J27-PSG-H', 'FV-J27-RBL-A', 'FV-J27-RBL-H', 'FV-J27-RMA-A', 'FV-J27-RMA-H',
  'FV-J27-RMA-T', 'FV-J27-ROM-A', 'FV-J27-ROM-H', 'FV-J27-SEV-A', 'FV-J27-SEV-H', 'FV-J27-SGE-A',
  'FV-J27-SGE-H', 'FV-J27-TOT-A', 'FV-J27-TOT-H', 'FV-J27-TOT-T', 'FV-J27-WHU-A', 'FV-J27-WHU-H',
  'FV-JER-0001', 'FV-JER-0002', 'FV-JER-0003', 'FV-JER-0004', 'FV-JER-0006', 'FV-JER-0009',
  'FV-JER-0010', 'FV-JER-0011', 'FV-JER-0012', 'FV-JER-0013', 'FV-JER-0014', 'FV-JER-0017',
  'FV-JER-0018', 'FV-JER-0019', 'FV-JER-0020', 'FV-JER-0021', 'FV-JER-0022', 'FV-JER-0023',
  'FV-JER-0024', 'FV-JER-0025', 'FV-JER-0026', 'FV-JER-0027', 'FV-JER-0028', 'FV-JER-0029',
  'FV-JER-0030', 'FV-JER-0031', 'FV-JER-0032', 'FV-JER-0034', 'FV-JER-0035', 'FV-JER-0036',
  'FV-JER-0037', 'FV-JER-0038', 'FV-JER-0039', 'FV-JER-0040', 'FV-JER-0041', 'FV-JER-0044',
  'FV-JER-0045', 'FV-JER-0046', 'FV-JER-0047', 'FV-JER-0048', 'FV-JER-0049', 'FV-JER-0050',
  'FV-JER-0051', 'FV-JER-0052', 'FV-JER-0053', 'FV-JER-0054', 'FV-JER-0055', 'FV-JER-0060',
  'FV-JER-0061', 'FV-JER-0062', 'FV-JER-0063', 'FV-JER-0064', 'FV-JER-0065', 'FV-JER-0066',
  'FV-JER-0067', 'FV-JER-0068', 'FV-JER-0069', 'FV-JER-0070', 'FV-JER-0071', 'FV-JER-0072',
  'FV-JER-0073', 'FV-JER-0074', 'FV-JER-0075', 'FV-JER-0076', 'FV-REF-007', 'FV-REF-009',
  'FV-REF-111', 'FV-TRN-103', 'FV-TRN-104');

UPDATE products SET price = 19.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-004', 'FV-BOT-119', 'FV-J26-SOM-A', 'FV-J27-ARG-A', 'FV-J27-ARG-H', 'FV-J27-BEL-A',
  'FV-J27-BEL-H', 'FV-J27-BRA-A', 'FV-J27-BRA-H', 'FV-J27-CIV-A', 'FV-J27-CIV-H', 'FV-J27-CMR-A',
  'FV-J27-CMR-H', 'FV-J27-COL-A', 'FV-J27-COL-H', 'FV-J27-CRO-A', 'FV-J27-CRO-H', 'FV-J27-EGY-A',
  'FV-J27-EGY-H', 'FV-J27-ENG-A', 'FV-J27-ENG-H', 'FV-J27-ESP-A', 'FV-J27-ESP-H', 'FV-J27-FRA-A',
  'FV-J27-FRA-H', 'FV-J27-GER-A', 'FV-J27-GER-H', 'FV-J27-GHA-A', 'FV-J27-GHA-H', 'FV-J27-ITA-A',
  'FV-J27-ITA-H', 'FV-J27-MAR-A', 'FV-J27-MAR-H', 'FV-J27-MEX-A', 'FV-J27-MEX-H', 'FV-J27-NED-A',
  'FV-J27-NED-H', 'FV-J27-NGA-A', 'FV-J27-NGA-H', 'FV-J27-POR-A', 'FV-J27-POR-H', 'FV-J27-RSA-A',
  'FV-J27-RSA-H', 'FV-J27-SEN-A', 'FV-J27-SEN-H', 'FV-J27-SOM-A', 'FV-J27-SOM-H', 'FV-J27-URU-A',
  'FV-J27-URU-H', 'FV-J27-USA-A', 'FV-J27-USA-H', 'FV-JER-0005', 'FV-JER-0007', 'FV-JER-0008',
  'FV-JER-0015', 'FV-JER-0016', 'FV-JER-0033', 'FV-JER-0042', 'FV-JER-0043', 'FV-JER-0056',
  'FV-JER-0057', 'FV-JER-0058', 'FV-JER-0059');

UPDATE products SET price = 20.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-020', 'FV-BOT-113', 'FV-BOT-117');

UPDATE products SET price = 21.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-019', 'FV-BOT-021', 'FV-BOT-109');

UPDATE products SET price = 22.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-002', 'FV-BOT-012', 'FV-BOT-026', 'FV-BOT-116');

UPDATE products SET price = 23.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-018', 'FV-BOT-022', 'FV-BOT-115');

UPDATE products SET price = 24.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-005', 'FV-BOT-007', 'FV-BOT-008', 'FV-BOT-009', 'FV-BOT-016', 'FV-BOT-017',
  'FV-BOT-023', 'FV-BOT-024', 'FV-BOT-025');

UPDATE products SET price = 25.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-014', 'FV-BOT-015', 'FV-BOT-112', 'FV-BOT-114');

UPDATE products SET price = 26.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-006', 'FV-BOT-010', 'FV-BOT-011', 'FV-BOT-101', 'FV-BOT-108', 'FV-BOT-110',
  'FV-BOT-111');

UPDATE products SET price = 27.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-003', 'FV-BOT-106');

UPDATE products SET price = 28.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-001', 'FV-BOT-013', 'FV-BOT-103', 'FV-BOT-105', 'FV-BOT-107', 'FV-BOT-120');

UPDATE products SET price = 29.99, sale_price = NULL, badge = IF(badge = 'Sale', NULL, badge) WHERE sku IN (
  'FV-BOT-102', 'FV-BOT-104', 'FV-BOT-118');

COMMIT;
