<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('PUT');
require_admin();

$id = whole(input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
$before = find_product($id);
[$p, $sizes, $images, $categoryIds] = validate_product(input(), $id);

$pdo = db();
$pdo->beginTransaction();
query('UPDATE products SET ' . implode(', ', array_map(fn($c) => "$c = ?", array_keys($p))) . ' WHERE id = ?', [...array_values($p), $id]);
if ($p['sku'] === null) query("UPDATE products SET sku = CONCAT('FV-', LPAD(id, 5, '0')) WHERE id = ?", [$id]);
save_product_relations($id, $sizes, $images, $categoryIds);
$pdo->commit();

delete_unused_images([$before['main_image'], $before['hero_image'], ...$before['images']]);
json_ok(['product' => find_product($id)], 'Product saved.');
