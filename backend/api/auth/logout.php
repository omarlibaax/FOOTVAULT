<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('POST');

forget_this_device();
$_SESSION = [];
session_regenerate_id(true);
json_ok(['csrf_token' => csrf_token()], 'You are signed out.');
