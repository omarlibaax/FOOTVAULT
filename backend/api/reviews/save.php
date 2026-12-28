<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('POST');
$user = require_user();

// One review per customer and product. Sending it again replaces the first one.
$data = input();
$id = whole($data['product_id'] ?? null) ?? 0;
$v = new Validator($data);
$comment = $v->text('comment', 'your review', 0, 1000);
$rating = whole($data['rating'] ?? null);
if ($rating === null || $rating < 1 || $rating > 5) $v->errors['rating'] = 'Choose 1 to 5 stars.';
$v->check();
if (!has_bought((int) $user['id'], $id)) json_error('You can review a product after it has been delivered to you.', 403);

query('INSERT INTO product_reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = ?, comment = ?, created_at = CURRENT_TIMESTAMP', [$id, $user['id'], $rating, $comment, $rating, $comment]);
json_ok(null, 'Thank you for your review.', 201);
