<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('PUT');
require_admin();

$id = whole(input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
$row = query('SELECT * FROM support_messages WHERE id = ?', [$id])->fetch();
if (!$row) json_error('We could not find that message.', 404);

// An answer goes to the customer's notifications. Without one, only the status changes.
if (array_key_exists('reply', input())) {
    if ($row['user_id'] === null) json_error('This customer has no account. Answer by email or phone.', 409);
    if ($row['reply'] !== '') json_error('This message was already answered.', 409);
    $v = new Validator(input());
    $reply = $v->text('reply', 'your answer', 2, 500);
    $v->check();
    db()->beginTransaction();
    query("UPDATE support_messages SET reply = ?, replied_at = CURRENT_TIMESTAMP, status = 'done' WHERE id = ?", [$reply, $id]);
    query('INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)', [$row['user_id'], 'The shop answered your message', $reply]);
    db()->commit();
    json_ok(null, 'Your answer was sent to the customer.');
}

$v = new Validator(input());
$status = $v->oneOf('status', 'a status', ['new', 'done']);
$v->check();
query('UPDATE support_messages SET status = ? WHERE id = ?', [$status, $id]);
json_ok(null, $status === 'done' ? 'Marked as done.' : 'Moved back to new.');
