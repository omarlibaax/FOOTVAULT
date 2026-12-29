<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('GET');
$user = require_user();

$present = fn($m) => ['id' => (int) $m['id'], 'user_id' => $m['user_id'] === null ? null : (int) $m['user_id']] + $m;

// Customers see their own messages. The admin's list needs scope=all.
if (text($_GET, 'scope') !== 'all') {
    $rows = query('SELECT id, user_id, topic, order_number, message, status, reply, replied_at, created_at FROM support_messages WHERE user_id = ? ORDER BY id DESC LIMIT 20', [$user['id']])->fetchAll();
    json_ok(['messages' => array_map($present, $rows)]);
}
require_admin();

$where = 'WHERE 1';
$params = [];
$status = text($_GET, 'status');
if (in_array($status, ['new', 'done'], true)) {
    $where .= ' AND m.status = ?';
    $params[] = $status;
}
if ($search = text($_GET, 'search')) {
    $like = '%' . addcslashes($search, '%_\\') . '%';
    $where .= ' AND (m.name LIKE ? OR m.email LIKE ? OR m.phone LIKE ? OR m.order_number LIKE ? OR m.message LIKE ?)';
    array_push($params, $like, $like, $like, $like, $like);
}
$perPage = max(1, min(100, whole($_GET['per_page'] ?? null) ?? 20));
$total = (int) query("SELECT COUNT(*) FROM support_messages m $where", $params)->fetchColumn();
$pages = max(1, (int) ceil($total / $perPage));
$page = max(1, min($pages, whole($_GET['page'] ?? null) ?? 1));
$offset = ($page - 1) * $perPage;
// The order is linked only when it belongs to the same email address.
$rows = query("SELECT m.*, o.id AS order_id FROM support_messages m
    LEFT JOIN orders o ON o.order_number = m.order_number AND o.customer_email = m.email
    $where ORDER BY m.status = 'done', m.id DESC LIMIT $perPage OFFSET $offset", $params)->fetchAll();

json_ok([
    'messages' => array_map(fn($m) => ['order_id' => $m['order_id'] === null ? null : (int) $m['order_id']] + $present($m), $rows),
    'waiting' => (int) query("SELECT COUNT(*) FROM support_messages WHERE status = 'new'")->fetchColumn(),
    'pagination' => ['page' => $page, 'per_page' => $perPage, 'total' => $total, 'pages' => $pages],
]);
