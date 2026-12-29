<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require __DIR__ . '/../../helpers/stripe.php';
require_method('PUT');
$admin = require_admin();

$id = whole(input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
$to = text(input(), 'order_status');
$v = new Validator(input());
$note = $v->text('note', 'the note', 0, 255);
$v->check();
if (!in_array($to, [...ORDER_FLOW, 'cancelled', 'refunded'], true)) json_error('Choose a valid status.', 422);

$pdo = db();
$stop = function (string $message, int $status = 409) use ($pdo): never {
    $pdo->rollBack();
    json_error($message, $status);
};
$pdo->beginTransaction();
$order = query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [$id])->fetch() ?: $stop('That order does not exist.', 404);
$from = $order['order_status'];
$message = 'Order marked as ' . str_replace('_', ' ', $to) . '.';

if ($to === 'refunded') {
    // Records a refund that was made by hand. It does not move money.
    if ($from !== 'cancelled' || $order['payment_status'] !== 'paid') $stop('Only a cancelled order that was paid can be marked as refunded.');
    query("UPDATE orders SET payment_status = 'refunded' WHERE id = ?", [$id]);
    query("UPDATE payments SET payment_status = 'refunded' WHERE order_id = ? AND payment_status = 'paid'", [$id]);
    notify_order($id, 'Payment refunded', 'The payment for order %s was marked as refunded.');
} elseif ($to === 'cancelled') {
    if (in_array($from, ['delivered', 'cancelled'], true)) $stop("This order is already $from.");
    cancel_order_row($id, $note, (int) $admin['id']);
    $message = $order['payment_status'] === 'paid'
        ? 'Order cancelled and stock returned. It was paid, so refund the customer.'
        : 'Order cancelled and stock returned.';
} else {
    if ($from === 'cancelled') $stop('A cancelled order cannot be reopened. The customer needs to order again.');
    $now = array_search($from, ORDER_FLOW);
    if (array_search($to, ORDER_FLOW) <= $now) $stop('This order is already ' . str_replace('_', ' ', $from) . '.');
    // One step at a time, so the customer's tracking never has a gap.
    if ($to !== ORDER_FLOW[$now + 1]) $stop('The next step for this order is ' . str_replace('_', ' ', ORDER_FLOW[$now + 1]) . '. Steps cannot be skipped.');
    if ($order['payment_method'] !== 'cod' && $order['payment_status'] !== 'paid') $stop('The payment has not been confirmed yet.');
    set_order_status($id, $to, $note, (int) $admin['id']);
    if ($to === 'confirmed') $message = 'Order approved.';
    if ($to === 'delivered' && $order['payment_method'] === 'cod') {
        query("UPDATE orders SET payment_status = 'paid' WHERE id = ?", [$id]);
        query("UPDATE payments SET payment_status = 'paid' WHERE order_id = ? AND payment_method = 'cod'", [$id]);
        $message = 'Order delivered and cash payment recorded.';
    }
}
$pdo->commit();

if ($to === 'cancelled' && $order['payment_method'] === 'online' && $order['payment_status'] !== 'paid' && stripe_enabled()) {
    // Close any payment page that is still open so a cancelled order cannot be paid.
    foreach (query("SELECT transaction_reference FROM payments WHERE order_id = ? AND payment_method = 'stripe'", [$id])->fetchAll(PDO::FETCH_COLUMN) as $ref) {
        try {
            stripe_request('POST', '/v1/checkout/sessions/' . rawurlencode($ref) . '/expire');
        } catch (Throwable $e) {
            error_log('[KICKZONE] ' . $e->getMessage());
        }
    }
}
json_ok(['order' => order_details($id)], $message);
