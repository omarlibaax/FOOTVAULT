<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('POST');
$user = require_user();

$id = whole(input()['product_id'] ?? null) ?? 0;
if (!query("SELECT 1 FROM products WHERE id = ? AND status = 'active'", [$id])->fetchColumn()) json_error('We could not find that product.', 404);
query('INSERT IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)', [$user['id'], $id]);
json_ok(null, 'Saved to your wishlist.', 201);
