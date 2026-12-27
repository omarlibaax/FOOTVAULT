<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('POST');
require_admin();

$v = new Validator(input());
$name = $v->text('category_name', 'a category name', 2, 80);
$description = $v->text('description', 'a description', 0, 255);
$v->check();
try {
    query('INSERT INTO categories (category_name, description) VALUES (?, ?)', [$name, $description]);
} catch (PDOException $e) {
    if ($e->getCode() !== '23000') throw $e;
    json_error('Please check the highlighted fields.', 422, ['category_name' => 'A category with this name exists.']);
}
json_ok(['id' => (int) db()->lastInsertId()], 'Category added.', 201);
