<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('DELETE');
$user = require_user();

// Customers delete their own review. Admins can delete any.
$id = id_param();
$sql = 'DELETE FROM product_reviews WHERE id = ?';
$params = [$id];
if ($user['role'] !== 'admin') {
    $sql .= ' AND user_id = ?';
    $params[] = $user['id'];
}
if (!query($sql, $params)->rowCount()) json_error('We could not find that review.', 404);
json_ok(null, 'Review deleted.');
