<?php
/**
 * Default settings. They match a fresh XAMPP install, so nothing needs changing
 * to run locally. To override a value, copy config.local.example.php to
 * config.local.php (which git ignores) and edit it there.
 */
$defaults = [
    'db_host' => '127.0.0.1',
    'db_port' => 3306,
    'db_name' => 'footvault_db',
    'db_user' => 'root',
    'db_pass' => '',

    // Address customers use to open the shop. Stripe sends them back here.
    'app_url' => 'http://localhost/footvault-shop',

    // Other origins allowed to call the API with cookies. Leave empty when the
    // site and the API share an address (the default, also through Vite's proxy).
    'allowed_origins' => [],

    // Money
    'currency'            => 'usd',
    'shipping_fee'        => 9.99,
    'free_shipping_over'  => 250.00,

    // Course demonstration: payments are simulated and real payment services are never contacted.
    'demo_mode' => true,

    // Only used when demo_mode is false. Online payment through Stripe Checkout. Hidden from customers until a key is set.
    'stripe_secret_key'     => '',
    'stripe_webhook_secret' => '',
    'stripe_api_base'       => 'https://api.stripe.com',
];

$localFile = __DIR__ . '/config.local.php';
$local = is_file($localFile) ? require $localFile : [];

return array_merge($defaults, is_array($local) ? $local : []);
