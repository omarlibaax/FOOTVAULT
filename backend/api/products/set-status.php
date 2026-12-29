<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('PUT');
require_admin();

// Show or hide a product without opening its form. Nothing else about the product changes.
$id = whole(input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
$v = new Validator(input());
$status = $v->oneOf('status', 'a status', ['active', 'draft']);
$v->check();
$product = query('SELECT product_name, main_image FROM products WHERE id = ?', [$id])->fetch() ?: json_error('We could not find that product.', 404);
if ($status === 'active' && !$product['main_image']) json_error('This product has no photo. Open it, add a main image, then make it active.', 409);

query('UPDATE products SET status = ? WHERE id = ?', [$status, $id]);
json_ok(['product' => find_product($id)], $status === 'active' ? "{$product['product_name']} is now in the shop." : "{$product['product_name']} is hidden from the shop.");
