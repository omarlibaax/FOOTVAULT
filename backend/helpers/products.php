<?php
const PRODUCT_COLUMNS = 'p.*, c.category_name, COALESCE(p.sale_price, p.price) AS final_price';

/** Turn product rows into API objects, loading sizes for all of them in one query. */
function present_products(array $rows): array
{
    if (!$rows) return [];
    $ids = array_column($rows, 'id');
    $marks = implode(',', array_fill(0, count($ids), '?'));
    $sizes = [];
    foreach (query("SELECT product_id, size, stock_quantity FROM product_sizes WHERE product_id IN ($marks) ORDER BY size", $ids) as $s) {
        $sizes[$s['product_id']][] = ['size' => $s['size'], 'stock' => (int) $s['stock_quantity']];
    }
    return array_map(fn($p) => [
        'id' => (int) $p['id'],
        'category_id' => (int) $p['category_id'],
        'category_name' => $p['category_name'],
        'product_name' => $p['product_name'],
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
        'stock' => array_sum(array_column($sizes[$p['id']] ?? [], 'stock')),
    ], $rows);
}

function find_product(int $id): array
{
    $row = query('SELECT ' . PRODUCT_COLUMNS . ' FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?', [$id])->fetch();
    if (!$row) json_error('We could not find that jersey.', 404);
    $product = present_products([$row])[0];
    $product['images'] = query('SELECT image_path FROM product_images WHERE product_id = ? ORDER BY id', [$id])->fetchAll(PDO::FETCH_COLUMN);
    $product['category_ids'] = array_map('intval', query('SELECT category_id FROM product_categories WHERE product_id = ?', [$id])->fetchAll(PDO::FETCH_COLUMN));
    return $product;
}

/** Validate the admin product form. */
function validate_product(array $data): array
{
    $v = new Validator($data);
    $p = [
        'product_name' => $v->text('product_name', 'a product name', 2, 160),
        'club_name'    => $v->text('club_name', 'a club or national team', 2, 80),
        'team_type'    => $v->oneOf('team_type', 'club or national team', ['club', 'national']),
        'kit_type'     => $v->oneOf('kit_type', 'a jersey type', ['Home', 'Away', 'Third', 'Training']),
        'season'       => $v->text('season', 'a season', 2, 10),
        'description'  => $v->text('description', 'a description', 1, 5000),
        'price'        => money($data['price'] ?? null),
        'sale_price'   => null,
        'badge'        => null,
        'is_featured'  => empty($data['is_featured']) ? 0 : 1,
    ];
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
    if ($p['main_image'] === '') $v->errors['main_image'] ??= 'Add a main image.';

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
        $stock = is_array($s) ? whole($s['stock'] ?? null) : null;
        if (!in_array($size, SIZES, true) || $stock === null || $stock < 0 || $stock > 100000) $v->errors['sizes'] = 'Stock must be a whole number, 0 or more.';
        else $sizes[$size] = $stock;
    }
    if (!$sizes && !isset($v->errors['sizes'])) $v->errors['sizes'] = 'Offer at least one size.';

    $v->check();
    return [$p, $sizes, $images, $categoryIds];
}

/** Save sizes, extra images and categories. Call inside a transaction. */
function save_product_relations(int $id, array $sizes, array $images, array $categoryIds): void
{
    $marks = implode(',', array_fill(0, count($sizes), '?'));
    query("DELETE FROM product_sizes WHERE product_id = ? AND size NOT IN ($marks)", [$id, ...array_keys($sizes)]);
    foreach ($sizes as $size => $stock) {
        query('INSERT INTO product_sizes (product_id, size, stock_quantity) VALUES (?, ?, ?)
               ON DUPLICATE KEY UPDATE stock_quantity = ?', [$id, $size, $stock, $stock]);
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
