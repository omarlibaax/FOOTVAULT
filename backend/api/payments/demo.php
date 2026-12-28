<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require __DIR__ . '/../../helpers/demo_payment.php';
require_method('POST');

// SIMULATION: the tester picks the outcome. Nothing here talks to a payment company.
$id = require_order_access(whole(input()['order_id'] ?? null) ?? 0)['id'];
$v = new Validator(input());
$phone = $v->phone();
$outcome = $v->oneOf('outcome', 'a result for the demo payment', array_keys(DEMO_OUTCOMES));
$v->check();

$pdo = db();
$pdo->beginTransaction();
// Locking the order makes a double click wait, then find the order already paid.
$order = query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [$id])->fetch();
$problem = match (true) {
    !isset(DEMO_METHODS[$order['payment_method']]) => 'This order does not use a demo payment.',
    $order['order_status'] === 'cancelled'         => 'This order was cancelled. Please order again.',
    $order['payment_status'] !== 'pending'         => 'This order is already paid.',
    default => null,
};
if ($problem) {
    $pdo->rollBack();
    json_error($problem, 409);
}
demo_payment_settle($order, $outcome, $phone);
$pdo->commit();
json_ok(['order' => order_details($id)], $outcome === 'approve' ? 'Demo payment approved.' : 'Demo payment failed: ' . DEMO_OUTCOMES[$outcome]);
