<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('PUT');
$user = require_user();

$v = new Validator(input());
$name = $v->text('full_name', 'your full name', 2, 120);
$email = $v->email();
$phone = $v->phone();
// Changing the sign-in email needs the password, so an open session cannot take over the account.
if ($email !== $user['email'] && !password_verify((string) (input()['current_password'] ?? ''), $user['password'])) {
    $v->errors['current_password'] = 'Enter your current password to change your email.';
}
$v->check();

try {
    query('UPDATE users SET full_name = ?, email = ?, phone = ? WHERE id = ?', [$name, $email, $phone, $user['id']]);
} catch (PDOException $e) {
    if ($e->getCode() !== '23000') throw $e;
    json_error('Please check the highlighted fields.', 422, ['email' => 'Another account uses this email.']);
}
json_ok(['user' => public_user(query('SELECT * FROM users WHERE id = ?', [$user['id']])->fetch())], 'Profile saved.');
