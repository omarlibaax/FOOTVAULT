<?php
const PRODUCT_COLUMNS = 'p.*, c.category_name, COALESCE(p.sale_price, p.price) AS final_price,
    (SELECT ROUND(AVG(r.rating), 1) FROM product_reviews r WHERE r.product_id = p.id) AS rating,
    (SELECT COUNT(*) FROM product_reviews r WHERE r.product_id = p.id) AS review_count';

/**
 * Well-known teams, most popular first. Real sales always come first in the "Most popular"
 * sorting; this order only decides between jerseys that sold equally, such as in a new shop.
 */
const POPULAR_TEAMS = [
    'Real Madrid', 'Barcelona', 'Man United', 'Liverpool', 'Arsenal', 'Man City', 'Chelsea', 'PSG', 'Bayern Munich', 'Juventus', 'AC Milan', 'Inter Milan',
    'Argentina', 'Brazil', 'Portugal', 'France', 'Spain', 'England', 'Germany', 'Somalia', 'Morocco', 'Italy', 'Netherlands',
];

/** Pieces sold, leaving out cancelled orders. Used by the "Most popular" sorting. */
const SOLD_COUNT = "(SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi JOIN orders o ON o.id = oi.order_id
    WHERE oi.product_id = p.id AND o.order_status <> 'cancelled')";

/** Turn product rows into API objects, loading sizes for all of them in one query. */
function present_products(array $rows): array
{
    if (!$rows) return [];
    $ids = array_column($rows, 'id');
    $marks = implode(',', array_fill(0, count($ids), '?'));
    $sizes = [];
    foreach (query("SELECT product_id, color, size, stock_quantity FROM product_sizes WHERE product_id IN ($marks) ORDER BY id", $ids) as $s) {
        $sizes[$s['product_id']][] = ['color' => $s['color'], 'size' => $s['size'], 'stock' => (int) $s['stock_quantity']];
    }
    foreach ($sizes as &$list) usort($list, fn($a, $b) => compare_sizes($a['size'], $b['size']));
    unset($list);
    return array_map(fn($p) => [
        'id' => (int) $p['id'],
        'category_id' => (int) $p['category_id'],
        'category_name' => $p['category_name'],
        'sku' => $p['sku'],
        'product_name' => $p['product_name'],
        'brand' => $p['brand'],
        'product_type' => $p['product_type'],
        'model' => $p['model'],
        'surface' => $p['surface'],
        'league' => $p['league'],
        'status' => $p['status'],
        'rating' => $p['rating'] === null ? null : (float) $p['rating'],
        'review_count' => (int) $p['review_count'],
        'club_name' => $p['club_name'],
        'team_type' => $p['team_type'],
        'kit_type' => $p['kit_type'],
        'season' => $p['season'],
        'description' => $p['description'],
        'price' => (float) $p['price'],
        'sale_price' => $p['sale_price'] === null ? null : (float) $p['sale_price'],
        'final_price' => (float) $p['final_price'],
        'main_image' => $p['main_image'],
        'hero_image' => $p['hero_image'],
        'is_featured' => (bool) $p['is_featured'],
        'badge' => $p['badge'],
        'created_at' => $p['created_at'],
        'sizes' => $sizes[$p['id']] ?? [],
        'colors' => array_values(array_unique(array_filter(array_column($sizes[$p['id']] ?? [], 'color'), 'strlen'))),
        'stock' => array_sum(array_column($sizes[$p['id']] ?? [], 'stock')),
    ], $rows);
}

function find_product(int $id): array
{
    $row = query('SELECT ' . PRODUCT_COLUMNS . ' FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?', [$id])->fetch();
    if (!$row) json_error('We could not find that product.', 404);
    $product = present_products([$row])[0];
    $product['images'] = query('SELECT image_path FROM product_images WHERE product_id = ? ORDER BY id', [$id])->fetchAll(PDO::FETCH_COLUMN);
    $product['category_ids'] = array_map('intval', query('SELECT category_id FROM product_categories WHERE product_id = ?', [$id])->fetchAll(PDO::FETCH_COLUMN));
    $photos = array_values(array_unique([$product['main_image'], ...$product['images']]));
    $product['credits'] = query('SELECT * FROM image_credits WHERE image_path IN (' . implode(',', array_fill(0, count($photos), '?')) . ')', $photos)->fetchAll();
    return $product;
}

/** Validate the admin product form. */
function validate_product(array $data, ?int $id = null): array
{
    $v = new Validator($data);
    $p = [
        'product_name' => $v->text('product_name', 'a product name', 2, 160),
        'brand'        => $v->text('brand', 'a brand', 2, 60),
        'product_type' => $v->text('product_type', 'a product type', 2, 40),
        'model'        => $v->text('model', 'a model', 0, 80),
        'surface'      => empty($data['surface']) ? null : $v->oneOf('surface', 'a playing surface', SURFACES),
        'club_name'    => $v->text('club_name', 'a club or national team', 0, 80),
        'league'       => $v->text('league', 'a league', 0, 60),
        'team_type'    => empty($data['team_type']) ? null : $v->oneOf('team_type', 'club or national team', TEAM_TYPES),
        'kit_type'     => empty($data['kit_type']) ? null : $v->oneOf('kit_type', 'a jersey type', KIT_TYPES),
        'season'       => $v->text('season', 'a season', 0, 10),
        'sku'          => $v->text('sku', 'a product code', 0, 40) ?: null,
        'status'       => $v->oneOf('status', 'a status', ['active', 'draft']),
        'description'  => $v->text('description', 'a description', 1, 5000),
        'price'        => money($data['price'] ?? null),
        'sale_price'   => null,
        'badge'        => null,
        'is_featured'  => empty($data['is_featured']) ? 0 : 1,
    ];
    if ($p['product_type'] === 'Jersey') {
        foreach (['club_name' => 'Enter a club or national team.', 'team_type' => 'Choose club or national team.', 'kit_type' => 'Choose a jersey type.', 'season' => 'Enter a season.'] as $field => $message) {
            if (!$p[$field]) $v->errors[$field] ??= $message;
        }
    }
    if ($p['sku'] && query('SELECT 1 FROM products WHERE sku = ? AND id <> ?', [$p['sku'], $id ?? 0])->fetchColumn()) $v->errors['sku'] = 'Another product already uses this code.';
    if (!$p['price']) $v->errors['price'] = 'Enter a price above 0.';
    if (($data['sale_price'] ?? '') !== '' && $data['sale_price'] !== null) {
        $p['sale_price'] = money($data['sale_price']);
        if (!$p['sale_price'] || $p['sale_price'] >= $p['price']) $v->errors['sale_price'] = 'The discount price must be above 0 and below the normal price.';
    }
    if (!empty($data['badge'])) $p['badge'] = $v->oneOf('badge', 'a badge', ['New', 'Bestseller', 'Sale']);

    foreach (['main_image' => 'main', 'hero_image' => 'homepage'] as $field => $label) {
        $p[$field] = text($data, $field);
        if ($p[$field] !== '' && !is_product_image($p[$field])) $v->errors[$field] = "Upload the $label image again.";
    }
    if ($p['main_image'] === '' && $p['status'] === 'active') $v->errors['main_image'] ??= 'Add a main image, or save the product as a draft.';

    $images = array_values(array_unique(array_filter((array) ($data['images'] ?? []), 'is_string')));
    if (count($images) > 8) $v->errors['images'] = 'Add at most 8 extra images.';
    foreach ($images as $path) if (!is_product_image($path)) $v->errors['images'] = 'Upload the extra images again.';

    $categoryIds = array_values(array_unique(array_filter(array_map('whole', (array) ($data['category_ids'] ?? [])))));
    $main = whole($data['category_id'] ?? null);
    if ($main) $categoryIds = array_values(array_unique([$main, ...$categoryIds]));
    if (!$main) $v->errors['category_id'] = 'Choose a main category.';
    else {
        $marks = implode(',', array_fill(0, count($categoryIds), '?'));
        if ((int) query("SELECT COUNT(*) FROM categories WHERE id IN ($marks)", $categoryIds)->fetchColumn() !== count($categoryIds)) {
            $v->errors['category_id'] = 'One of the categories no longer exists. Reload the page.';
        }
    }
    $p['category_id'] = $main;

    $sizes = [];
    foreach ((array) ($data['sizes'] ?? []) as $s) {
        $size = is_array($s) ? text($s, 'size') : '';
        $color = is_array($s) ? text($s, 'color') : '';
        $stock = is_array($s) ? whole($s['stock'] ?? null) : null;
        if ($size === '' || mb_strlen($size) > 20 || mb_strlen($color) > 40) $v->errors['sizes'] = 'Every row needs a size of at most 20 characters.';
        elseif ($stock === null || $stock < 0 || $stock > 100000) $v->errors['sizes'] = 'Stock must be a whole number, 0 or more.';
        elseif (isset($sizes[mb_strtolower("$color|$size")])) $v->errors['sizes'] = 'The same color and size is listed twice.';
        else $sizes[mb_strtolower("$color|$size")] = [$color, $size, $stock];
    }
    if (count(array_unique(array_map(fn($s) => $s[0] === '', $sizes))) > 1) $v->errors['sizes'] = 'Give every row a color, or leave the color empty on all of them.';
    if (!$sizes && !isset($v->errors['sizes'])) $v->errors['sizes'] = 'Offer at least one size.';

    $v->check();
    return [$p, $sizes, $images, $categoryIds];
}

/** Save sizes, extra images and categories. Call inside a transaction. */
function save_product_relations(int $id, array $sizes, array $images, array $categoryIds): void
{
    $marks = implode(',', array_fill(0, count($sizes), '(?, ?)'));
    query("DELETE FROM product_sizes WHERE product_id = ? AND (color, size) NOT IN ($marks)", [$id, ...array_merge(...array_map(fn($s) => [$s[0], $s[1]], array_values($sizes)))]);
    foreach ($sizes as [$color, $size, $stock]) {
        query('INSERT INTO product_sizes (product_id, color, size, stock_quantity) VALUES (?, ?, ?, ?)
               ON DUPLICATE KEY UPDATE stock_quantity = ?', [$id, $color, $size, $stock, $stock]);
    }
    query('DELETE FROM product_images WHERE product_id = ?', [$id]);
    foreach ($images as $path) query('INSERT INTO product_images (product_id, image_path) VALUES (?, ?)', [$id, $path]);
    query('DELETE FROM product_categories WHERE product_id = ?', [$id]);
    foreach ($categoryIds as $cid) query('INSERT INTO product_categories (product_id, category_id) VALUES (?, ?)', [$id, $cid]);
}

function is_product_image(string $path): bool
{
    return preg_match('#^uploads/products/[A-Za-z0-9_-]+\.(jpg|png|webp)$#', $path) === 1
        && is_file(__DIR__ . '/../' . $path);
}

/** Delete uploaded files that no product uses any more. Bundled sample images are kept. */
function delete_unused_images(array $paths): void
{
    foreach (array_unique($paths) as $path) {
        if (!preg_match('#^uploads/products/jersey_[a-f0-9]{32}\.(jpg|png|webp)$#', $path)) continue;
        $used = query('SELECT (SELECT COUNT(*) FROM products WHERE main_image = ? OR hero_image = ?)
                            + (SELECT COUNT(*) FROM product_images WHERE image_path = ?)', [$path, $path, $path])->fetchColumn();
        $file = __DIR__ . '/../' . $path;
        if (!$used && is_file($file)) unlink($file);
    }
}

/** Only customers who received a product may review it. */
function has_bought(int $userId, int $productId): bool
{
    return (bool) query("SELECT 1 FROM order_items i JOIN orders o ON o.id = i.order_id
                         WHERE o.user_id = ? AND i.product_id = ? AND o.order_status = 'delivered' LIMIT 1", [$userId, $productId])->fetchColumn();
}
