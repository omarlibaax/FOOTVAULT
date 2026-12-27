<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('DELETE');
require_admin();

$id = whole($_GET['id'] ?? input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
$used = (int) query('SELECT COUNT(*) FROM products WHERE category_id = ?', [$id])->fetchColumn();
if ($used) json_error("This is the main category of $used product" . ($used === 1 ? '' : 's') . '. Move them to another category first.', 409);
if (!query('DELETE FROM categories WHERE id = ?', [$id])->rowCount()) json_error('That category no longer exists.', 404);
json_ok(null, 'Category deleted.');
