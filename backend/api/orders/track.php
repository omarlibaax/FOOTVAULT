<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require_method('POST');

// For guests on another device: the order number and the email must both match.
$number = strtoupper(text(input(), 'order_number'));
$email = mb_strtolower(text(input(), 'email'));
$recent = array_filter($_SESSION['track_tries'] ?? [], fn($t) => $t > time() - 600);
if (count($recent) >= 15) json_error('Too many tries. Wait 10 minutes and try again.', 429);

$id = query('SELECT id FROM orders WHERE order_number = ? AND customer_email = ?', [$number, $email])->fetchColumn();
if (!$id) {
    $_SESSION['track_tries'] = [...$recent, time()];
    json_error('No order matches that number and email.', 404);
}
$_SESSION['guest_orders'] = array_values(array_unique([...($_SESSION['guest_orders'] ?? []), (int) $id]));
json_ok(['order_id' => (int) $id]);
