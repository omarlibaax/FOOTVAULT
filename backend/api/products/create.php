<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('POST');
require_admin();

[$p, $sizes, $images, $categoryIds] = validate_product(input());

$pdo = db();
$pdo->beginTransaction();
$columns = array_keys($p);
query('INSERT INTO products (' . implode(', ', $columns) . ') VALUES (' . implode(', ', array_fill(0, count($p), '?')) . ')', array_values($p));
$id = (int) $pdo->lastInsertId();
if ($p['sku'] === null) query("UPDATE products SET sku = CONCAT('FV-', LPAD(id, 5, '0')) WHERE id = ?", [$id]);
save_product_relations($id, $sizes, $images, $categoryIds);
$pdo->commit();

json_ok(['product' => find_product($id)], 'Product added.', 201);
