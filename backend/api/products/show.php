<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('GET');

$product = find_product(id_param());

// Same team first, then the same kind of team.
$related = query(
    'SELECT ' . PRODUCT_COLUMNS . ' FROM products p JOIN categories c ON c.id = p.category_id
     WHERE p.id <> ? ORDER BY (p.club_name = ?) DESC, (p.team_type = ?) DESC, p.created_at DESC LIMIT 4',
    [$product['id'], $product['club_name'], $product['team_type']]
)->fetchAll();

json_ok(['product' => $product, 'related' => present_products($related)]);
