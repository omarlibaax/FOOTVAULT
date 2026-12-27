<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require __DIR__ . '/../../helpers/stripe.php';
require_method('POST');

$order = require_order_access(whole(input()['order_id'] ?? null) ?? 0);
if ($order['payment_method'] !== 'online' || !stripe_enabled()) json_error('This order is not paid online.', 409);
try {
    // Reuse a payment page that is still open, so an order cannot be paid twice.
    $session = refresh_stripe_payment($order['id']);
    $order = order_details($order['id']);
    if ($order['payment_status'] === 'paid') json_error('This order is already paid.', 409);
    if ($order['order_status'] === 'cancelled') json_error('This order was cancelled. Please order again.', 409);
    $open = ($session['status'] ?? '') === 'open' && !empty($session['url']);
    json_ok(['payment_url' => $open ? $session['url'] : stripe_start_checkout($order)]);
} catch (RuntimeException $e) {
    error_log('[FOOTVAULT] ' . $e->getMessage());
    json_error('The payment service is not answering. Try again in a moment.', 502);
}
