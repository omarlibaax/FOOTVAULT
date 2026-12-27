<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('GET');
require_admin();

$where = "WHERE u.role = 'customer'";
$params = [];
if ($search = text($_GET, 'search')) {
    $like = '%' . addcslashes($search, '%_\\') . '%';
    $where .= ' AND (u.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
    $params = [$like, $like, $like];
}
$perPage = max(1, min(100, whole($_GET['per_page'] ?? null) ?? 20));
$total = (int) query("SELECT COUNT(*) FROM users u $where", $params)->fetchColumn();
$pages = max(1, (int) ceil($total / $perPage));
$page = max(1, min($pages, whole($_GET['page'] ?? null) ?? 1));
$offset = ($page - 1) * $perPage;
$rows = query("SELECT u.id, u.full_name, u.email, u.phone, u.is_active, u.created_at,
        COUNT(o.id) AS order_count, COALESCE(SUM(IF(o.payment_status = 'paid', o.total_amount, 0)), 0) AS total_spent
 FROM users u LEFT JOIN orders o ON o.user_id = u.id
 $where GROUP BY u.id ORDER BY u.created_at DESC, u.id DESC LIMIT $perPage OFFSET $offset", $params)->fetchAll();

json_ok([
    'customers' => array_map(fn($c) => ['id' => (int) $c['id'], 'is_active' => (bool) $c['is_active'], 'order_count' => (int) $c['order_count'], 'total_spent' => (float) $c['total_spent']] + $c, $rows),
    'pagination' => ['page' => $page, 'per_page' => $perPage, 'total' => $total, 'pages' => $pages],
]);
