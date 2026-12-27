<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require __DIR__ . '/../../helpers/stripe.php';
require_method('POST');

// The browser only says "check now". Whether the order is paid comes from Stripe.
$order = require_order_access(whole(input()['order_id'] ?? null) ?? 0);
if ($order['payment_method'] === 'online' && $order['payment_status'] === 'pending') {
    try {
        refresh_stripe_payment($order['id']);
    } catch (RuntimeException $e) {
        error_log('[FOOTVAULT] ' . $e->getMessage());
        json_error('The payment could not be checked yet. Try again in a moment.', 502);
    }
}
json_ok(['order' => order_details($order['id'])]);
