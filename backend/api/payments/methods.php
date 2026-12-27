<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/stripe.php';
require_method('GET');

json_ok(['cod' => true, 'online' => stripe_enabled()]);
