<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/cart.php';
require_method('POST');
$userId = (int) require_user()['id'];

// After sign-in the browser hands over the guest cart once.
$cartId = cart_id_for($userId);
foreach (guest_items(input()['items'] ?? null) as $item) {
    $limit = min(MAX_PER_LINE, available_stock($item['product_id'], $item['color'], $item['size']));
    if ($limit < 1) continue;
    $quantity = min($limit, $item['quantity']);
    query('INSERT INTO cart_items (cart_id, product_id, color, size, quantity) VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE quantity = LEAST(?, quantity + ?)',
        [$cartId, $item['product_id'], $item['color'], $item['size'], $quantity, $limit, $quantity]);
}
send_user_cart($userId);
