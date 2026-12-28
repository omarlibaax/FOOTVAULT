<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/stripe.php';
require __DIR__ . '/../../helpers/demo_payment.php';
require_method('GET');

json_ok(['cod' => true, 'online' => stripe_enabled(), 'demo' => config('demo_mode') ? DEMO_METHODS : (object) []]);
