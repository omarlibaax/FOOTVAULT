<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/cart.php';
require_method('POST');
$userId = (int) require_user()['id'];

[$productId, $color, $size, $quantity] = cart_line_input(input());
$cartId = cart_id_for($userId);
$inCart = (int) query('SELECT quantity FROM cart_items WHERE cart_id = ? AND product_id = ? AND color = ? AND size = ?', [$cartId, $productId, $color, $size])->fetchColumn();
$wanted = $inCart + $quantity;
$stock = available_stock($productId, $color, $size);
if ($stock < 1) json_error('This size is sold out.', 409);
if ($wanted > $stock) json_error("Only $stock left in this size" . ($inCart ? ", and $inCart already in your cart." : '.'), 409);
if ($wanted > MAX_PER_LINE) json_error('You can buy up to ' . MAX_PER_LINE . ' of one size.', 409);

query('INSERT INTO cart_items (cart_id, product_id, color, size, quantity) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = ?', [$cartId, $productId, $color, $size, $wanted, $wanted]);
send_user_cart($userId, 'Added to your cart.');
