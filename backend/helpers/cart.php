<?php
/** Read and check product_id + size (+ quantity) from a request. */
function cart_line_input(array $src, bool $withQuantity = true): array
{
    $productId = whole($src['product_id'] ?? null);
    $size = text($src, 'size');
    $quantity = $withQuantity ? whole($src['quantity'] ?? null) : 1;
    if (!$productId || $productId < 1) json_error('Choose a jersey first.', 422);
    if (!in_array($size, SIZES, true)) json_error('Choose a size first.', 422, ['size' => 'Choose a size.']);
    if ($quantity === null || $quantity < 1 || $quantity > MAX_PER_LINE) {
        json_error('Choose a quantity from 1 to ' . MAX_PER_LINE . '.', 422, ['quantity' => 'Choose 1 to ' . MAX_PER_LINE . '.']);
    }
    return [$productId, $size, $quantity];
}

/** Check a guest's list of lines and merge duplicates. */
function guest_items(mixed $items): array
{
    if (!is_array($items) || count($items) > 50) json_error('That cart could not be read.', 422);
    $merged = [];
    foreach ($items as $item) {
        [$id, $size, $qty] = cart_line_input(is_array($item) ? $item : []);
        $merged["$id-$size"] = ['product_id' => $id, 'size' => $size, 'quantity' => min(MAX_PER_LINE, ($merged["$id-$size"]['quantity'] ?? 0) + $qty)];
    }
    return array_values($merged);
}

function cart_id_for(int $userId): int
{
    query('INSERT INTO carts (user_id) VALUES (?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)', [$userId]);
    return (int) db()->lastInsertId();
}

function user_cart_items(int $userId): array
{
    return query('SELECT ci.product_id, ci.size, ci.quantity FROM cart_items ci JOIN carts c ON c.id = ci.cart_id
                  WHERE c.user_id = ? ORDER BY ci.id', [$userId])->fetchAll();
}

function available_stock(int $productId, string $size): int
{
    return (int) query('SELECT stock_quantity FROM product_sizes WHERE product_id = ? AND size = ?', [$productId, $size])->fetchColumn();
}

function shipping_for(float $subtotal): float
{
    return $subtotal <= 0 || $subtotal >= config('free_shipping_over') ? 0.0 : (float) config('shipping_fee');
}

/** Price a list of lines from the database. Prices sent by the browser are never used. */
function price_cart(array $items, bool $lock = false): array
{
    $lines = [];
    $subtotal = 0.0;
    $count = 0;
    if ($lock) {
        // A fixed locking order stops two checkouts from deadlocking each other.
        usort($items, fn($a, $b) => [(int) $a['product_id'], array_search($a['size'], SIZES)] <=> [(int) $b['product_id'], array_search($b['size'], SIZES)]);
    }
    foreach ($items as $item) {
        $p = query(
            'SELECT p.id, p.product_name, p.club_name, p.kit_type, p.season, p.main_image, p.price,
                    COALESCE(p.sale_price, p.price) AS unit_price, s.stock_quantity
             FROM products p LEFT JOIN product_sizes s ON s.product_id = p.id AND s.size = ?
             WHERE p.id = ?' . ($lock ? ' FOR UPDATE' : ''),
            [$item['size'], $item['product_id']]
        )->fetch();
        if (!$p) continue; // the product was deleted
        $qty = (int) $item['quantity'];
        $stock = (int) $p['stock_quantity'];
        $total = round((float) $p['unit_price'] * $qty, 2);
        $lines[] = [
            'product_id' => (int) $p['id'], 'product_name' => $p['product_name'], 'club_name' => $p['club_name'],
            'kit_type' => $p['kit_type'], 'season' => $p['season'], 'image' => $p['main_image'],
            'size' => $item['size'], 'quantity' => $qty, 'stock' => $stock,
            'unit_price' => (float) $p['unit_price'], 'original_price' => (float) $p['price'], 'line_total' => $total,
            'problem' => $stock >= $qty ? null : ($stock > 0 ? "Only $stock left in this size." : 'This size is sold out.'),
        ];
        $subtotal += $total;
        $count += $qty;
    }
    $subtotal = round($subtotal, 2);
    $shipping = shipping_for($subtotal);
    return [
        'items' => $lines, 'count' => $count, 'subtotal' => $subtotal, 'shipping' => $shipping,
        'total' => round($subtotal + $shipping, 2), 'free_shipping_over' => (float) config('free_shipping_over'),
    ];
}

function send_user_cart(int $userId, string $message = ''): never
{
    json_ok(price_cart(user_cart_items($userId)), $message);
}
