<?php
/** The React app reads this from /api/auth/me.php and sends it back as X-CSRF-Token. */
function csrf_token(): string
{
    return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function verify_csrf(): void
{
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!hash_equals(csrf_token(), $sent)) {
        json_error('Your session expired. Please try again.', 403, [], ['code' => 'csrf_expired']);
    }
}
