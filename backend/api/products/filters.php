<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('GET');

/**
 * Choices for the shop's filter panel, taken from the products customers can see.
 * With ?category= or ?type= the choices only cover that category, so boots show boot sizes.
 */
$where = "p.status = 'active'";
$params = [];
if (($category = text($_GET, 'category')) !== '') {
    $where .= ' AND EXISTS (SELECT 1 FROM product_categories pc JOIN categories k ON k.id = pc.category_id WHERE pc.product_id = p.id AND (k.id = ? OR k.category_name = ?))';
    array_push($params, whole($category) ?? 0, $category);
}
if (($type = text($_GET, 'type')) !== '') {
    $where .= ' AND p.product_type = ?';
    $params[] = $type;
}
$count = fn(string $column, string $extra = ''): array => array_map(
    fn($r) => ['name' => $r['name'], 'total' => (int) $r['total']],
    query("SELECT p.$column AS name, COUNT(*) AS total FROM products p WHERE $where AND p.$column <> '' $extra GROUP BY p.$column ORDER BY p.$column", $params)->fetchAll()
);
$sizes = query("SELECT DISTINCT s.size FROM product_sizes s JOIN products p ON p.id = s.product_id WHERE $where", $params)->fetchAll(PDO::FETCH_COLUMN);
usort($sizes, 'compare_sizes');
$price = query("SELECT MIN(COALESCE(p.sale_price, p.price)) AS low, MAX(COALESCE(p.sale_price, p.price)) AS high FROM products p WHERE $where", $params)->fetch();

json_ok([
    'clubs' => $count('club_name', "AND p.team_type = 'club'"),
    'national_teams' => $count('club_name', "AND p.team_type = 'national'"),
    'leagues' => $count('league'),
    'brands' => $count('brand'),
    'surfaces' => $count('surface'),
    'seasons' => query("SELECT DISTINCT p.season FROM products p WHERE $where AND p.season <> '' ORDER BY p.season DESC", $params)->fetchAll(PDO::FETCH_COLUMN),
    'sizes' => $sizes,
    'categories' => query("SELECT c.id, c.category_name, COUNT(p.id) AS total FROM categories c
                           JOIN product_categories pc ON pc.category_id = c.id JOIN products p ON p.id = pc.product_id AND p.status = 'active'
                           GROUP BY c.id, c.category_name ORDER BY c.id")->fetchAll(),
    'price' => ['min' => (float) $price['low'], 'max' => (float) $price['high']],
]);
