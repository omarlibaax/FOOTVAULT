<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require_method('GET');
require_admin();

$days = in_array($d = whole($_GET['days'] ?? null), [7, 30, 90], true) ? $d : 30;
// A sale counts once it is not cancelled, and online orders only after payment is confirmed.
$sale = "order_status <> 'cancelled' AND (payment_method = 'cod' OR payment_status = 'paid')";

$totals = query("SELECT COALESCE(SUM(IF($sale, total_amount, 0)), 0) AS sales, COUNT(*) AS orders,
                        COALESCE(SUM(IF(payment_status = 'paid' AND order_status <> 'cancelled', total_amount, 0)), 0) AS revenue,
                        COALESCE(SUM($sale), 0) AS sale_count,
                        COALESCE(SUM(order_status = 'pending'), 0) AS pending FROM orders")->fetch();
$byDay = query("SELECT DATE(created_at) AS day, SUM(total_amount) AS sales, COUNT(*) AS orders FROM orders
                WHERE $sale AND created_at >= UTC_DATE() - INTERVAL " . ($days - 1) . ' DAY GROUP BY DATE(created_at)')->fetchAll(PDO::FETCH_UNIQUE);
// The breakdowns below cover the chosen period. Everything is counted by MySQL.
$since = 'o.created_at >= UTC_DATE() - INTERVAL ' . ($days - 1) . ' DAY';
$sold = str_replace(['order_status', 'payment_'], ['o.order_status', 'o.payment_'], $sale);
$counts = fn(string $sql): array => array_map(fn($r) => ['label' => $r['label'], 'value' => (float) $r['value']], query($sql)->fetchAll());
$chart = [];
for ($i = $days - 1; $i >= 0; $i--) {
    $day = gmdate('Y-m-d', time() - $i * 86400);
    $chart[] = ['day' => $day, 'sales' => (float) ($byDay[$day]['sales'] ?? 0), 'orders' => (int) ($byDay[$day]['orders'] ?? 0)];
}

json_ok([
    'total_sales' => (float) $totals['sales'],
    'total_revenue' => (float) $totals['revenue'],
    'average_order' => $totals['sale_count'] ? round($totals['sales'] / $totals['sale_count'], 2) : 0,
    'items_sold' => (int) query("SELECT COALESCE(SUM(i.quantity), 0) FROM order_items i JOIN orders o ON o.id = i.order_id WHERE $sold")->fetchColumn(),
    'new_customers' => (int) query("SELECT COUNT(*) FROM users o WHERE role = 'customer' AND $since")->fetchColumn(),
    'by_status' => $counts("SELECT o.order_status AS label, COUNT(*) AS value FROM orders o WHERE $since GROUP BY o.order_status"),
    'by_method' => $counts("SELECT o.payment_method AS label, SUM(o.total_amount) AS value FROM orders o WHERE $sold AND $since GROUP BY o.payment_method ORDER BY value DESC"),
    'by_type' => $counts("SELECT COALESCE(p.product_type, 'Deleted products') AS label, SUM(i.quantity) AS value FROM order_items i JOIN orders o ON o.id = i.order_id
        LEFT JOIN products p ON p.id = i.product_id WHERE $sold AND $since GROUP BY COALESCE(p.product_type, 'Deleted products') ORDER BY value DESC, label LIMIT 6"),
    // Counted per product, not per name, so renaming a product does not split its sales. Deleted products keep their old name.
    'top_products' => array_map(fn($r) => [
        'id' => $r['id'] === null ? null : (int) $r['id'], 'label' => $r['label'], 'image' => $r['image'],
        'value' => (int) $r['value'], 'orders' => (int) $r['orders'], 'sales' => (float) $r['sales'], 'stock' => $r['stock'] === null ? null : (int) $r['stock'],
    ], query("SELECT p.id, COALESCE(p.product_name, MAX(i.product_name)) AS label, p.main_image AS image, SUM(i.quantity) AS value,
                     COUNT(DISTINCT o.id) AS orders, SUM(i.quantity * i.unit_price) AS sales,
                     (SELECT SUM(s.stock_quantity) FROM product_sizes s WHERE s.product_id = p.id) AS stock
              FROM order_items i JOIN orders o ON o.id = i.order_id LEFT JOIN products p ON p.id = i.product_id
              WHERE $sold AND $since GROUP BY p.id, p.product_name, p.main_image, IF(p.id IS NULL, i.product_name, '')
              ORDER BY value DESC, sales DESC, label LIMIT 10")->fetchAll()),
    'total_orders' => (int) $totals['orders'],
    'pending_orders' => (int) $totals['pending'],
    'total_products' => (int) query('SELECT COUNT(*) FROM products')->fetchColumn(),
    'total_customers' => (int) query("SELECT COUNT(*) FROM users WHERE role = 'customer'")->fetchColumn(),
    'recent_orders' => array_map('present_order', query('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 6')->fetchAll()),
    'low_stock' => array_map(fn($r) => ['id' => (int) $r['id'], 'stock' => (int) $r['stock']] + $r, query(
        'SELECT p.id, p.product_name, TRIM(CONCAT(s.color, " ", s.size)) AS size, s.stock_quantity AS stock FROM product_sizes s JOIN products p ON p.id = s.product_id
         WHERE p.status = "active" AND s.stock_quantity <= 3 ORDER BY s.stock_quantity, p.product_name LIMIT 6')->fetchAll()),
    'chart' => $chart,
]);
