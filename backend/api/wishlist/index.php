<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('GET');

$rows = query('SELECT ' . PRODUCT_COLUMNS . " FROM wishlist_items w JOIN products p ON p.id = w.product_id AND p.status = 'active'
               JOIN categories c ON c.id = p.category_id WHERE w.user_id = ? ORDER BY w.created_at DESC, p.id DESC", [require_user()['id']])->fetchAll();
json_ok(['products' => present_products($rows)]);
