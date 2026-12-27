<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('GET');

/** Choices for the shop's filter panel, taken from the products that exist. */
$teams = query('SELECT club_name AS name, team_type, COUNT(*) AS total FROM products GROUP BY club_name, team_type ORDER BY club_name')->fetchAll();
$of = fn(string $type): array => array_values(array_map(
    fn($t) => ['name' => $t['name'], 'total' => (int) $t['total']],
    array_filter($teams, fn($t) => $t['team_type'] === $type)
));
$price = query('SELECT MIN(COALESCE(sale_price, price)) AS low, MAX(COALESCE(sale_price, price)) AS high FROM products')->fetch();

json_ok([
    'clubs' => $of('club'),
    'national_teams' => $of('national'),
    'seasons' => query('SELECT DISTINCT season FROM products ORDER BY season DESC')->fetchAll(PDO::FETCH_COLUMN),
    'sizes' => SIZES,
    'categories' => query('SELECT id, category_name FROM categories ORDER BY id')->fetchAll(),
    'price' => ['min' => (float) $price['low'], 'max' => (float) $price['high']],
]);
