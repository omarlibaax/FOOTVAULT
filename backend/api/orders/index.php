<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require_method('GET');
$user = require_user();

$where = [];
$params = [];
// scope=all is the admin list. Everyone else only ever gets their own orders.
if (text($_GET, 'scope') === 'all') {
    require_admin();
    if ($search = text($_GET, 'search')) {
        $like = '%' . addcslashes($search, '%_\\') . '%';
        $where[] = '(o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_email LIKE ?)';
        array_push($params, $like, $like, $like);
    }
} else {
    $where[] = 'o.user_id = ?';
    $params[] = $user['id'];
}
if (text($_GET, 'status') === 'to_approve') {
    // Unpaid demo and online orders wait for the customer, not for the shop.
    $where[] = "o.order_status = 'pending' AND (o.payment_method = 'cod' OR o.payment_status = 'paid')";
} elseif (in_array($status = text($_GET, 'status'), [...ORDER_FLOW, 'cancelled'], true)) {
    $where[] = 'o.order_status = ?';
    $params[] = $status;
}
$sqlWhere = $where ? 'WHERE ' . implode(' AND ', $where) : '';
$perPage = max(1, min(100, whole($_GET['per_page'] ?? null) ?? 20));
$total = (int) query("SELECT COUNT(*) FROM orders o $sqlWhere", $params)->fetchColumn();
$pages = max(1, (int) ceil($total / $perPage));
$page = max(1, min($pages, whole($_GET['page'] ?? null) ?? 1));
$offset = ($page - 1) * $perPage;

$rows = query("SELECT o.*, (SELECT COALESCE(SUM(quantity), 0) FROM order_items i WHERE i.order_id = o.id) AS item_count
               FROM orders o $sqlWhere ORDER BY o.created_at DESC, o.id DESC LIMIT $perPage OFFSET $offset", $params)->fetchAll();
json_ok(['orders' => array_map('present_order', $rows), 'pagination' => ['page' => $page, 'per_page' => $perPage, 'total' => $total, 'pages' => $pages]]);
