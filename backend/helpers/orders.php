<?php
const ORDER_FLOW = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
const STATUS_MESSAGES = [
    'pending'          => ['Order placed', 'We received order %s.'],
    'confirmed'        => ['Order confirmed', 'Order %s is confirmed.'],
    'processing'       => ['Order in progress', 'We are preparing order %s.'],
    'packed'           => ['Order packed', 'Order %s is packed and ready to ship.'],
    'shipped'          => ['Order shipped', 'Order %s is on its way.'],
    'out_for_delivery' => ['Out for delivery', 'Order %s arrives today.'],
    'delivered'        => ['Order delivered', 'Order %s was delivered.'],
    'cancelled'        => ['Order cancelled', 'Order %s was cancelled.'],
];

/** Example: FV-261223-7KQ2MX. The random part cannot be guessed from other orders. */
function new_order_number(): string
{
    $alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    do {
        $code = '';
        for ($i = 0; $i < 6; $i++) $code .= $alphabet[random_int(0, 31)];
        $number = 'FV-' . gmdate('ymd') . '-' . $code;
    } while (query('SELECT 1 FROM orders WHERE order_number = ?', [$number])->fetchColumn());
    return $number;
}

function present_order(array $o): array
{
    foreach (['id', 'user_id', 'item_count'] as $k) if (isset($o[$k])) $o[$k] = (int) $o[$k];
    foreach (['subtotal', 'shipping_fee', 'total_amount'] as $k) $o[$k] = (float) $o[$k];
    return $o;
}

function order_details(int $id): ?array
{
    $order = query('SELECT * FROM orders WHERE id = ?', [$id])->fetch();
    if (!$order) return null;
    $order = present_order($order);
    $order['items'] = array_map(fn($i) => [
        'id' => (int) $i['id'], 'product_id' => $i['product_id'] === null ? null : (int) $i['product_id'],
        'product_name' => $i['product_name'], 'color' => $i['color'], 'size' => $i['size'], 'quantity' => (int) $i['quantity'],
        'unit_price' => (float) $i['unit_price'], 'line_total' => round($i['unit_price'] * $i['quantity'], 2),
        'image' => $i['main_image'],
    ], query('SELECT i.*, p.main_image FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = ? ORDER BY i.id', [$id])->fetchAll());
    $order['history'] = query('SELECT order_status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY id', [$id])->fetchAll();
    $order['payments'] = array_map(fn($p) => ['amount' => (float) $p['amount'], 'is_demo' => (bool) $p['is_demo']] + $p, query(
        'SELECT payment_method, is_demo, transaction_reference, amount, payment_status, failure_reason, updated_at FROM payments WHERE order_id = ? ORDER BY id DESC', [$id])->fetchAll());
    return $order;
}

/** An order the caller may see: their own, one placed as a guest in this session, or any for admins. */
function require_order_access(int $id): array
{
    $user = current_user();
    $order = order_details($id);
    $allowed = $order && (
        ($user && ($user['role'] === 'admin' || $order['user_id'] === (int) $user['id']))
        || in_array($id, $_SESSION['guest_orders'] ?? [], true)
    );
    if (!$allowed) json_error('We could not find that order.', 404);
    return $order;
}

/**
 * Change an order's status, add it to the tracking history and notify the customer.
 * Every status change goes through here. Call inside a transaction.
 */
function set_order_status(int $id, string $status, string $note = '', ?int $changedBy = null): void
{
    query('UPDATE orders SET order_status = ? WHERE id = ?', [$status, $id]);
    query('INSERT INTO order_status_history (order_id, order_status, note, changed_by) VALUES (?, ?, ?, ?)', [$id, $status, $note, $changedBy]);
    [$title, $message] = STATUS_MESSAGES[$status];
    notify_order($id, $title, $message);
}

/** In-app notification for the customer of an order. Guests have no account, so they get none. */
function notify_order(int $id, string $title, string $message): void
{
    $order = query('SELECT user_id, order_number FROM orders WHERE id = ?', [$id])->fetch();
    if (!$order || !$order['user_id']) return;
    query('INSERT INTO notifications (user_id, order_id, title, message) VALUES (?, ?, ?, ?)',
        [$order['user_id'], $id, $title, sprintf($message, $order['order_number'])]);
}

/** Put the stock back and close the order. Call inside a transaction with the order row locked. */
function cancel_order_row(int $id, string $note = '', ?int $changedBy = null): void
{
    query('UPDATE product_sizes s JOIN (
             SELECT product_id, color, size, SUM(quantity) AS qty FROM order_items WHERE order_id = ? AND product_id IS NOT NULL GROUP BY product_id, color, size
           ) i ON i.product_id = s.product_id AND i.color = s.color AND i.size = s.size
           SET s.stock_quantity = s.stock_quantity + i.qty', [$id]);
    query("UPDATE orders SET payment_status = IF(payment_status = 'pending', 'failed', payment_status) WHERE id = ?", [$id]);
    query("UPDATE payments SET payment_status = 'failed' WHERE order_id = ? AND payment_status = 'pending'", [$id]);
    set_order_status($id, 'cancelled', $note, $changedBy);
}
