<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/cart.php';
require_method('PUT');
$userId = (int) require_user()['id'];

[$productId, $color, $size, $quantity] = cart_line_input(input());
$stock = available_stock($productId, $color, $size);
if ($quantity > $stock) json_error($stock ? "Only $stock left in this size." : 'This size is sold out.', 409);
query('UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ? AND color = ? AND size = ?', [$quantity, cart_id_for($userId), $productId, $color, $size]);
send_user_cart($userId);
