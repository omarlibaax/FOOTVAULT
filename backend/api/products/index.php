<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('GET');

$where = [];
$params = [];
$add = function (string $sql, mixed ...$values) use (&$where, &$params): void {
    $where[] = $sql;
    array_push($params, ...$values);
};
/** "a,b,c" in the address becomes a list. */
$list = fn(string $key): array => array_slice(array_values(array_filter(array_map('trim', explode(',', text($_GET, $key))), 'strlen')), 0, 30);
$in = fn(array $v): string => implode(',', array_fill(0, count($v), '?'));

foreach (array_slice(preg_split('/\s+/', text($_GET, 'search'), -1, PREG_SPLIT_NO_EMPTY), 0, 6) as $word) {
    $like = '%' . addcslashes($word, '%_\\') . '%';
    $add('(p.product_name LIKE ? OR p.club_name LIKE ? OR p.season LIKE ?)', $like, $like, $like);
}
if (in_array($team = text($_GET, 'team'), ['club', 'national'], true)) $add('p.team_type = ?', $team);
if ($clubs = $list('club')) $add('p.club_name IN (' . $in($clubs) . ')', ...$clubs);
if ($seasons = $list('season')) $add('p.season IN (' . $in($seasons) . ')', ...$seasons);
if ($sizes = array_values(array_intersect($list('size'), SIZES))) {
    $add('EXISTS (SELECT 1 FROM product_sizes s WHERE s.product_id = p.id AND s.stock_quantity > 0 AND s.size IN (' . $in($sizes) . '))', ...$sizes);
}
if ($category = whole($_GET['category'] ?? null)) $add('EXISTS (SELECT 1 FROM product_categories pc WHERE pc.product_id = p.id AND pc.category_id = ?)', $category);
if (($min = money($_GET['min_price'] ?? null)) !== null) $add('COALESCE(p.sale_price, p.price) >= ?', $min);
if (($max = money($_GET['max_price'] ?? null)) !== null) $add('COALESCE(p.sale_price, p.price) <= ?', $max);
if (text($_GET, 'sale') === '1') $add('p.sale_price IS NOT NULL');
if (in_array($badge = text($_GET, 'badge'), ['New', 'Bestseller', 'Sale'], true)) $add('p.badge = ?', $badge);
if (text($_GET, 'featured') === '1') $add('p.is_featured = 1');

$order = match (text($_GET, 'sort')) {
    'price_asc'  => 'final_price ASC, p.id',
    'price_desc' => 'final_price DESC, p.id',
    'name'       => 'p.product_name, p.id',
    default      => 'p.created_at DESC, p.id DESC',
};
$perPage = max(1, min(60, whole($_GET['per_page'] ?? null) ?? 12));
$page = max(1, min(100000, whole($_GET['page'] ?? null) ?? 1));
$sqlWhere = $where ? 'WHERE ' . implode(' AND ', $where) : '';

$total = (int) query("SELECT COUNT(*) FROM products p $sqlWhere", $params)->fetchColumn();
$pages = max(1, (int) ceil($total / $perPage));
$page = min($page, $pages);
$offset = ($page - 1) * $perPage;
$rows = query(
    'SELECT ' . PRODUCT_COLUMNS . " FROM products p JOIN categories c ON c.id = p.category_id $sqlWhere ORDER BY $order LIMIT $perPage OFFSET $offset",
    $params
)->fetchAll();

json_ok([
    'products' => present_products($rows),
    'pagination' => ['page' => $page, 'per_page' => $perPage, 'total' => $total, 'pages' => $pages],
]);
