<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('DELETE');
require_admin();

$id = whole($_GET['id'] ?? input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
$product = find_product($id);
query('DELETE FROM products WHERE id = ?', [$id]); // past orders keep the name and price
delete_unused_images([$product['main_image'], $product['hero_image'], ...$product['images']]);
json_ok(null, 'Product deleted.');
