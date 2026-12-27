<?php
/** Loaded first by every API endpoint. */
declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

function config(string $key): mixed
{
    static $config = null;
    $config ??= require __DIR__ . '/../config/config.php';
    return $config[$key] ?? null;
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/response.php';
require_once __DIR__ . '/validation.php';
require_once __DIR__ . '/../middleware/session.php';
require_once __DIR__ . '/../middleware/csrf.php';
require_once __DIR__ . '/../middleware/auth.php';

set_exception_handler(function (Throwable $e): void {
    error_log('[FOOTVAULT] ' . $e);
    try {
        if (db()->inTransaction()) db()->rollBack();
    } catch (Throwable) {
        json_error('The shop cannot reach its database. Check that MySQL is running and footvault_db is imported.', 503);
    }
    json_error('Something went wrong on the server. Please try again.', 500);
});

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && in_array($origin, config('allowed_origins'), true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Vary: Origin');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/** Allow one HTTP method. Anything that changes data must also carry the CSRF token. */
function require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
        header("Allow: $method");
        json_error("Use $method for this address.", 405);
    }
    start_session();
    if ($method !== 'GET') verify_csrf();
}
