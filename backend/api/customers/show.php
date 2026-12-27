<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require_method('GET');
require_admin();

$id = id_param();
$c = query("SELECT id, full_name, email, phone, is_active, created_at FROM users WHERE id = ? AND role = 'customer'", [$id])->fetch()
    ?: json_error('We could not find that customer.', 404);
$orders = query('SELECT o.*, (SELECT COALESCE(SUM(quantity), 0) FROM order_items i WHERE i.order_id = o.id) AS item_count
                 FROM orders o WHERE o.user_id = ? ORDER BY o.created_at DESC, o.id DESC', [$id])->fetchAll();
json_ok([
    'customer' => ['id' => (int) $c['id'], 'is_active' => (bool) $c['is_active']] + $c,
    'orders' => array_map('present_order', $orders),
]);
