<?php
/**
 * DEMO payment gateway for the course project. Everything happens in this database:
 * no payment company is contacted, no PIN is asked for and no money moves.
 */
const DEMO_METHODS = ['evc_demo' => 'EVC Plus Demo', 'waafi_demo' => 'Waafi Demo'];

/** What the person testing can choose, and why a payment did not go through. */
const DEMO_OUTCOMES = [
    'approve'      => '',
    'decline'      => 'Declined on the phone (simulated).',
    'low_balance'  => 'Not enough balance (simulated).',
];

/** Open a pending demo payment and return its id. The amount always comes from the order. */
function demo_payment_open(int $orderId, string $method, float $amount): int
{
    $reference = 'DEMO-' . strtoupper(strtok($method, '_')) . '-' . strtoupper(bin2hex(random_bytes(6)));
    query('INSERT INTO payments (order_id, payment_method, is_demo, transaction_reference, amount) VALUES (?, ?, 1, ?, ?)',
        [$orderId, $method, $reference, $amount]);
    return (int) db()->lastInsertId();
}

/** Settle a demo payment. Call inside a transaction with the order row locked. */
function demo_payment_settle(array $order, string $outcome, string $phone): void
{
    $id = (int) $order['id'];
    // A failed try stays on record, so trying again opens a new payment.
    $paymentId = query("SELECT id FROM payments WHERE order_id = ? AND is_demo = 1 AND payment_status = 'pending' ORDER BY id DESC LIMIT 1", [$id])->fetchColumn()
        ?: demo_payment_open($id, $order['payment_method'], (float) $order['total_amount']);
    $paid = $outcome === 'approve';
    query('UPDATE payments SET payment_status = ?, payer_phone = ?, failure_reason = ? WHERE id = ?',
        [$paid ? 'paid' : 'failed', $phone, DEMO_OUTCOMES[$outcome], $paymentId]);
    if (!$paid) return;
    query("UPDATE orders SET payment_status = 'paid' WHERE id = ?", [$id]);
    if ($order['order_status'] === 'pending') set_order_status($id, 'confirmed', DEMO_METHODS[$order['payment_method']] . ' payment received (simulated).');
}
