<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require __DIR__ . '/../../helpers/stripe.php';

// Called by Stripe, not by a browser: the signature replaces the CSRF token.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_error('Use POST for this address.', 405);
$payload = file_get_contents('php://input') ?: '';
if (!valid_stripe_signature($payload, $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '')) json_error('Invalid signature.', 400);

$event = json_decode($payload, true);
if (in_array($event['type'] ?? '', ['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'checkout.session.expired'], true)) {
    apply_stripe_session($event['data']['object']);
}
json_ok();
