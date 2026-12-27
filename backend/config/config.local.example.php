<?php
// Copy this file to config.local.php and keep only the lines you need to change.
// config.local.php holds secrets: never commit it.
return [
    'db_user' => 'root',
    'db_pass' => '',
    'app_url' => 'http://localhost/footvault',
    'stripe_secret_key'     => '', // Stripe Dashboard > Developers > API keys
    'stripe_webhook_secret' => '', // Stripe Dashboard > Developers > Webhooks
];
