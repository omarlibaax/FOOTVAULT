<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('GET');

$user = current_user();
json_ok([
    'user' => $user ? public_user($user) : null,
    'csrf_token' => csrf_token(),
]);
