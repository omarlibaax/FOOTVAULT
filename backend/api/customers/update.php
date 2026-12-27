<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('PUT');
require_admin();

$id = whole(input()['id'] ?? null) ?? json_error('A valid id is required.', 422);
if (!query("SELECT 1 FROM users WHERE id = ? AND role = 'customer'", [$id])->fetchColumn()) json_error('We could not find that customer.', 404);

$v = new Validator(input());
$name = $v->text('full_name', 'a full name', 2, 120);
$phone = $v->phone();
$v->check();
$active = empty(input()['is_active']) ? 0 : 1;
query('UPDATE users SET full_name = ?, phone = ?, is_active = ? WHERE id = ?', [$name, $phone, $active, $id]);
if (!$active) query('DELETE FROM auth_tokens WHERE user_id = ?', [$id]);
json_ok(null, $active ? 'Customer saved.' : 'Customer saved. They can no longer sign in.');
