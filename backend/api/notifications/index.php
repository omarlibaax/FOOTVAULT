<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('GET');
$user = require_user();

$rows = query('SELECT id, order_id, title, message, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50', [$user['id']])->fetchAll();
json_ok([
    'unread' => (int) query('SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0', [$user['id']])->fetchColumn(),
    'notifications' => array_map(fn($n) => ['id' => (int) $n['id'], 'order_id' => $n['order_id'] === null ? null : (int) $n['order_id'], 'is_read' => (bool) $n['is_read']] + $n, $rows),
]);
