<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('PUT');
$user = require_user();

// One notification by id, or every one of the caller's own when "all" is true.
if ((input()['all'] ?? null) === true) {
    query('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [$user['id']]);
} else {
    $id = whole(input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
    if (!query('SELECT 1 FROM notifications WHERE id = ? AND user_id = ?', [$id, $user['id']])->fetchColumn()) json_error('We could not find that notification.', 404);
    query('UPDATE notifications SET is_read = 1 WHERE id = ?', [$id]);
}
json_ok(['unread' => (int) query('SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0', [$user['id']])->fetchColumn()]);
