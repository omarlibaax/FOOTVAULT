<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/cart.php';
require_method('POST');

// Current prices and stock for a guest cart that lives in the browser.
json_ok(price_cart(guest_items(input()['items'] ?? null)));
