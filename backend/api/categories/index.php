<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('GET');

json_ok(['categories' => array_map(
    fn($c) => ['id' => (int) $c['id'], 'product_count' => (int) $c['product_count']] + $c,
    query('SELECT c.*, (SELECT COUNT(*) FROM product_categories pc WHERE pc.category_id = c.id) AS product_count FROM categories c ORDER BY c.id')->fetchAll()
)]);
