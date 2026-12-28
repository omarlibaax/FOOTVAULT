<?php
/** Small Stripe Checkout client. Card details are typed on Stripe's page and never reach this server. */
function stripe_enabled(): bool
{
    // The course project runs in demo mode: real payment services stay off, even if a key is present.
    return !config('demo_mode') && config('stripe_secret_key') !== '';
}

function stripe_request(string $method, string $path, array $params = []): array
{
    if (!stripe_enabled()) throw new RuntimeException('Real payments are turned off.');
    $ch = curl_init(rtrim(config('stripe_api_base'), '/') . $path);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_HTTPHEADER     => ['Authorization: Bearer ' . config('stripe_secret_key')],
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT        => 25,
    ]);
    if ($method === 'POST') curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($params));
    $body = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    $data = is_string($body) ? json_decode($body, true) : null;
    if ($status !== 200 || !is_array($data)) {
        throw new RuntimeException("Stripe request failed ($status): " . ($data['error']['message'] ?? $error));
    }
    return $data;
}

/** Open a Stripe page for an order and record it as a pending payment. Returns the page address. */
function stripe_start_checkout(array $order): string
{
    $cents = fn(float $n): int => (int) round($n * 100);
    $lines = array_map(fn($i) => [
        'quantity' => $i['quantity'],
        'price_data' => [
            'currency' => config('currency'), 'unit_amount' => $cents($i['unit_price']),
            'product_data' => ['name' => $i['product_name'] . ' (' . trim($i['color'] . ' ' . $i['size']) . ')'],
        ],
    ], $order['items']);
    if ($order['shipping_fee'] > 0) {
        $lines[] = ['quantity' => 1, 'price_data' => [
            'currency' => config('currency'), 'unit_amount' => $cents($order['shipping_fee']), 'product_data' => ['name' => 'Shipping'],
        ]];
    }
    $back = rtrim(config('app_url'), '/') . '/order/' . $order['id'];
    $session = stripe_request('POST', '/v1/checkout/sessions', [
        'mode' => 'payment',
        'client_reference_id' => $order['order_number'],
        'customer_email' => $order['customer_email'],
        'metadata' => ['order_id' => $order['id']],
        'line_items' => $lines,
        'success_url' => $back . '?payment=return',
        'cancel_url' => $back . '?payment=cancelled',
        'expires_at' => time() + 3600,
    ]);
    query("INSERT INTO payments (order_id, payment_method, transaction_reference, amount) VALUES (?, 'stripe', ?, ?)",
        [$order['id'], $session['id'], $order['total_amount']]);
    return $session['url'];
}

/**
 * Apply what Stripe says about a checkout session. $session must come from Stripe's
 * API or a signed webhook, never from the browser. Safe to run more than once.
 */
function apply_stripe_session(array $session): void
{
    $pdo = db();
    $pdo->beginTransaction();
    $orderId = query('SELECT order_id FROM payments WHERE transaction_reference = ?', [$session['id']])->fetchColumn();
    if (!$orderId) { $pdo->rollBack(); return; }
    $order = query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [$orderId])->fetch();
    $payment = query('SELECT * FROM payments WHERE transaction_reference = ? FOR UPDATE', [$session['id']])->fetch();

    if (($session['payment_status'] ?? '') === 'paid') {
        $amountOk = (int) $session['amount_total'] === (int) round($order['total_amount'] * 100)
            && strtolower($session['currency'] ?? '') === strtolower(config('currency'));
        if (!$amountOk) {
            error_log("[KICKZONE] Stripe amount does not match order {$order['order_number']}; left unpaid for review.");
        } elseif (!in_array($payment['payment_status'], ['paid', 'refunded'], true)) {
            query("UPDATE payments SET payment_status = 'paid' WHERE id = ?", [$payment['id']]);
            query("UPDATE orders SET payment_status = 'paid' WHERE id = ?", [$orderId]);
            if ($order['order_status'] === 'pending') set_order_status((int) $orderId, 'confirmed', 'Payment received.');
            if ($order['order_status'] === 'cancelled') error_log("[KICKZONE] Cancelled order {$order['order_number']} was paid; refund it in Stripe.");
        }
    } elseif (($session['status'] ?? '') === 'expired' && $payment['payment_status'] === 'pending') {
        query("UPDATE payments SET payment_status = 'failed' WHERE id = ?", [$payment['id']]);
        $open = query("SELECT COUNT(*) FROM payments WHERE order_id = ? AND payment_status = 'pending'", [$orderId])->fetchColumn();
        if (!$open && $order['order_status'] === 'pending' && $order['payment_status'] !== 'paid') cancel_order_row((int) $orderId);
    }
    $pdo->commit();
}

/** Ask Stripe about the latest payment of an order and record the answer. Returns the session. */
function refresh_stripe_payment(int $orderId): ?array
{
    $ref = query("SELECT transaction_reference FROM payments WHERE order_id = ? AND payment_method = 'stripe' ORDER BY id DESC LIMIT 1", [$orderId])->fetchColumn();
    if (!$ref || !stripe_enabled()) return null;
    $session = stripe_request('GET', '/v1/checkout/sessions/' . rawurlencode($ref));
    apply_stripe_session($session);
    return $session;
}

/** Check the Stripe-Signature header of a webhook. */
function valid_stripe_signature(string $payload, string $header): bool
{
    $secret = config('stripe_webhook_secret');
    if ($secret === '') return false;
    $time = 0;
    $signatures = [];
    foreach (explode(',', $header) as $part) {
        [$k, $v] = array_pad(explode('=', trim($part), 2), 2, '');
        if ($k === 't') $time = (int) $v;
        if ($k === 'v1') $signatures[] = $v;
    }
    if (abs(time() - $time) > 300) return false;
    $expected = hash_hmac('sha256', "$time.$payload", $secret);
    foreach ($signatures as $s) if (hash_equals($expected, $s)) return true;
    return false;
}
