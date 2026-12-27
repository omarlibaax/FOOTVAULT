<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('POST');

$v = new Validator(input());
$name = $v->text('full_name', 'your full name', 2, 120);
$email = $v->email();
$phone = $v->phone();
$password = $v->newPassword('password', 'confirm_password');
$v->check();

try {
    query('INSERT INTO users (full_name, email, phone, password) VALUES (?, ?, ?, ?)',
        [$name, $email, $phone, password_hash($password, PASSWORD_DEFAULT)]);
} catch (PDOException $e) {
    if ($e->getCode() !== '23000') throw $e;
    json_error('Please check the highlighted fields.', 422, ['email' => 'An account with this email already exists. Sign in instead.']);
}

$user = query('SELECT * FROM users WHERE id = ?', [(int) db()->lastInsertId()])->fetch();
sign_in($user);
json_ok(['user' => public_user($user), 'csrf_token' => csrf_token()], 'Your account is ready.', 201);
