<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('PUT');
require_admin();

$id = whole(input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
$v = new Validator(input());
$name = $v->text('category_name', 'a category name', 2, 80);
$description = $v->text('description', 'a description', 0, 255);
$v->check();
if (!query('SELECT 1 FROM categories WHERE id = ?', [$id])->fetchColumn()) json_error('That category no longer exists.', 404);
try {
    query('UPDATE categories SET category_name = ?, description = ? WHERE id = ?', [$name, $description, $id]);
} catch (PDOException $e) {
    if ($e->getCode() !== '23000') throw $e;
    json_error('Please check the highlighted fields.', 422, ['category_name' => 'A category with this name exists.']);
}
json_ok(null, 'Category saved.');
