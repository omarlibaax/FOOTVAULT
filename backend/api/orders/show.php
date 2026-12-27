<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require __DIR__ . '/../../helpers/orders.php';
require_method('GET');

json_ok(['order' => require_order_access(id_param())]);
