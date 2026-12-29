<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/cart.php';
require __DIR__ . '/../../helpers/orders.php';
require __DIR__ . '/../../helpers/stripe.php';
require __DIR__ . '/../../helpers/demo_payment.php';
require_method('POST');

$user = current_user();
$data = input();
$v = new Validator($data);
$name = $v->text('full_name', 'your full name', 2, 120);
$email = $v->email();
$phone = $v->phone();
$district = $v->oneOf('district', 'your district', array_keys(config('shipping_districts')));
$address = $v->text('address', 'your delivery address', 5, 255);
$method = $v->oneOf('payment_method', 'a payment method', ['cod', ...(stripe_enabled() ? ['online'] : []), ...(config('demo_mode') ? array_keys(DEMO_METHODS) : [])]);
$v->check();
$country = config('delivery_country');
$city = "$district, " . config('delivery_city');

$pdo = db();
$pdo->beginTransaction();

// A signed-in customer buys what is in the saved cart. Locking the cart row makes a
// double click wait here, then find an empty cart instead of ordering twice.
if ($user) {
    query('SELECT id FROM carts WHERE user_id = ? FOR UPDATE', [$user['id']])->fetch();
    $items = user_cart_items((int) $user['id']);
} else {
    $items = guest_items($data['items'] ?? null);
}

$cart = price_cart($items, lock: true, district: $district);
if (!$cart['items']) {
    $pdo->rollBack();
    json_error('Your cart is empty.', 409);
}
foreach ($cart['items'] as $line) {
    if ($line['problem']) {
        $pdo->rollBack();
        json_error("{$line['product_name']} ({$line['size']}): {$line['problem']} Update your cart to continue.", 409, [], ['data' => $cart]);
    }
}
// Never charge a total the customer has not seen.
if (money($data['expected_total'] ?? null) !== $cart['total']) {
    $pdo->rollBack();
    json_error('Prices changed while you were checking out. Review the new total and place the order again.', 409, [], ['data' => $cart]);
}

$number = new_order_number();
query(
    'INSERT INTO orders (user_id, order_number, customer_name, customer_email, customer_phone, country, city,
                         shipping_address, subtotal, shipping_fee, total_amount, payment_method)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [$user['id'] ?? null, $number, $name, $email, $phone, $country, $city, $address,
     $cart['subtotal'], $cart['shipping'], $cart['total'], $method]
);
$orderId = (int) $pdo->lastInsertId();

foreach ($cart['items'] as $line) {
    query('INSERT INTO order_items (order_id, product_id, product_name, color, size, quantity, unit_price) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [$orderId, $line['product_id'], str_contains($line['product_name'], $line['season']) ? $line['product_name'] : "{$line['product_name']} {$line['season']}", $line['color'], $line['size'], $line['quantity'], $line['unit_price']]);
    $sold = query('UPDATE product_sizes SET stock_quantity = stock_quantity - ? WHERE product_id = ? AND color = ? AND size = ? AND stock_quantity >= ?',
        [$line['quantity'], $line['product_id'], $line['color'], $line['size'], $line['quantity']])->rowCount();
    if ($sold !== 1) throw new RuntimeException("Stock changed while order $number was locked.");
}
if ($method === 'cod') {
    query("INSERT INTO payments (order_id, payment_method, amount) VALUES (?, 'cod', ?)", [$orderId, $cart['total']]);
} elseif (isset(DEMO_METHODS[$method])) {
    demo_payment_open($orderId, $method, $cart['total']);
}
set_order_status($orderId, 'pending');
if ($user) query('DELETE ci FROM cart_items ci JOIN carts c ON c.id = ci.cart_id WHERE c.user_id = ?', [$user['id']]);
$pdo->commit();

if (!$user) $_SESSION['guest_orders'][] = $orderId;

$order = order_details($orderId);
$paymentUrl = null;
if ($method === 'online') {
    try {
        $paymentUrl = stripe_start_checkout($order);
    } catch (Throwable $e) {
        // The order is saved. The order page lets the customer try the payment again.
        error_log('[KICKZONE] ' . $e->getMessage());
    }
}
json_ok(['order' => $order, 'payment_url' => $paymentUrl], 'Order placed.', 201);
