<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('PUT');
$user = require_user();

$v = new Validator(input());
$password = $v->newPassword('password', 'confirm_password');
if (!password_verify((string) (input()['current_password'] ?? ''), $user['password'])) {
    $v->errors['current_password'] = 'That is not your current password.';
}
$v->check();

$user['password'] = password_hash($password, PASSWORD_DEFAULT);
query('UPDATE users SET password = ? WHERE id = ?', [$user['password'], $user['id']]);
query('DELETE FROM auth_tokens WHERE user_id = ?', [$user['id']]);
sign_in($user); // keeps this device signed in; every other session ends
json_ok(['csrf_token' => csrf_token()], 'Password changed. Other devices have been signed out.');
