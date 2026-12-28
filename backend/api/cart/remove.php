<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/cart.php';
require_method('DELETE');
$userId = (int) require_user()['id'];

[$productId, $color, $size] = cart_line_input(input(), false);
query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ? AND color = ? AND size = ?', [cart_id_for($userId), $productId, $color, $size]);
send_user_cart($userId, 'Removed from your cart.');
