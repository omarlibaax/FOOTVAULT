<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('GET');

$product = find_product(id_param());
$user = current_user();
if ($product['status'] !== 'active' && ($user['role'] ?? '') !== 'admin') json_error('We could not find that product.', 404);

// Same team first, then the same kind of product, brand and team.
$related = query(
    'SELECT ' . PRODUCT_COLUMNS . ' FROM products p JOIN categories c ON c.id = p.category_id
     WHERE p.id <> ? AND p.status = "active"
     ORDER BY (p.club_name <> "" AND p.club_name = ?) DESC, (p.product_type = ?) DESC, (p.category_id = ?) DESC, (p.brand = ?) DESC, (p.team_type <=> ?) DESC, p.created_at DESC LIMIT 4',
    [$product['id'], $product['club_name'], $product['product_type'], $product['category_id'], $product['brand'], $product['team_type']]
)->fetchAll();

$reviews = query('SELECT r.id, r.user_id, r.rating, r.comment, r.created_at, u.full_name FROM product_reviews r JOIN users u ON u.id = r.user_id
                  WHERE r.product_id = ? ORDER BY r.created_at DESC, r.id DESC LIMIT 100', [$product['id']])->fetchAll();
json_ok([
    'product' => $product,
    'related' => present_products($related),
    'reviews' => array_map(fn($r) => [
        // Only the first name is shown to other customers.
        'id' => (int) $r['id'], 'rating' => (int) $r['rating'], 'comment' => $r['comment'], 'created_at' => $r['created_at'],
        'author' => explode(' ', trim($r['full_name']))[0], 'mine' => $user && (int) $r['user_id'] === (int) $user['id'],
    ], $reviews),
    'can_review' => $user !== null && has_bought((int) $user['id'], $product['id']),
]);
