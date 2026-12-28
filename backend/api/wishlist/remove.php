<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('DELETE');

query('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?', [require_user()['id'], id_param('product_id')]);
json_ok(null, 'Removed from your wishlist.');
