<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require_method('GET');
require_admin();

$days = in_array($d = whole($_GET['days'] ?? null), [7, 30, 90], true) ? $d : 30;
// A sale counts once it is not cancelled, and online orders only after payment is confirmed.
$sale = "order_status <> 'cancelled' AND (payment_method = 'cod' OR payment_status = 'paid')";

$totals = query("SELECT COALESCE(SUM(IF($sale, total_amount, 0)), 0) AS sales, COUNT(*) AS orders,
                        COALESCE(SUM(order_status = 'pending'), 0) AS pending FROM orders")->fetch();
$byDay = query("SELECT DATE(created_at) AS day, SUM(total_amount) AS sales, COUNT(*) AS orders FROM orders
                WHERE $sale AND created_at >= UTC_DATE() - INTERVAL " . ($days - 1) . ' DAY GROUP BY DATE(created_at)')->fetchAll(PDO::FETCH_UNIQUE);
$chart = [];
for ($i = $days - 1; $i >= 0; $i--) {
    $day = gmdate('Y-m-d', time() - $i * 86400);
    $chart[] = ['day' => $day, 'sales' => (float) ($byDay[$day]['sales'] ?? 0), 'orders' => (int) ($byDay[$day]['orders'] ?? 0)];
}

json_ok([
    'total_sales' => (float) $totals['sales'],
    'total_orders' => (int) $totals['orders'],
    'pending_orders' => (int) $totals['pending'],
    'total_products' => (int) query('SELECT COUNT(*) FROM products')->fetchColumn(),
    'total_customers' => (int) query("SELECT COUNT(*) FROM users WHERE role = 'customer'")->fetchColumn(),
    'recent_orders' => array_map('present_order', query('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 6')->fetchAll()),
    'low_stock' => array_map(fn($r) => ['id' => (int) $r['id'], 'stock' => (int) $r['stock']] + $r, query(
        'SELECT p.id, p.product_name, s.size, s.stock_quantity AS stock FROM product_sizes s JOIN products p ON p.id = s.product_id
         WHERE s.stock_quantity <= 3 ORDER BY s.stock_quantity, p.product_name LIMIT 6')->fetchAll()),
    'chart' => $chart,
]);
