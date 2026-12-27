<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/cart.php';
require_method('GET');

send_user_cart((int) require_user()['id']);
