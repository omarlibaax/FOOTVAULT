<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/products.php';
require_method('GET');
require_admin();

/** The code a new product of this type will get, shown in the admin form before it is saved. */
json_ok(['sku' => next_sku(text($_GET, 'type'))]);
