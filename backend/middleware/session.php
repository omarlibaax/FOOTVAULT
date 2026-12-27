<?php
const REMEMBER_COOKIE = 'footvault_remember';
const REMEMBER_DAYS = 30;

function is_https(): bool
{
    return !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('footvault_session');
    session_set_cookie_params([
        'lifetime' => 0, 'path' => '/', 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax',
    ]);
    session_start();
}

function set_remember_cookie(string $value, int $expires): void
{
    setcookie(REMEMBER_COOKIE, $value, [
        'expires' => $expires, 'path' => '/', 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax',
    ]);
}

/** Create a "remember me" token: selector finds the row, validator proves ownership. */
function remember_user(int $userId): void
{
    $selector = bin2hex(random_bytes(12));
    $validator = bin2hex(random_bytes(32));
    query('DELETE FROM auth_tokens WHERE expires_at < UTC_TIMESTAMP()');
    query(
        'INSERT INTO auth_tokens (user_id, selector, validator_hash, expires_at)
         VALUES (?, ?, ?, UTC_TIMESTAMP() + INTERVAL ' . REMEMBER_DAYS . ' DAY)',
        [$userId, $selector, hash('sha256', $validator)]
    );
    set_remember_cookie("$selector:$validator", time() + REMEMBER_DAYS * 86400);
}

function forget_this_device(): void
{
    $selector = explode(':', $_COOKIE[REMEMBER_COOKIE] ?? '')[0];
    if ($selector !== '') query('DELETE FROM auth_tokens WHERE selector = ?', [$selector]);
    set_remember_cookie('', time() - 3600);
}

/** Changes whenever the password does, which signs out every older session. */
function password_stamp(string $passwordHash): string
{
    return substr(hash('sha256', $passwordHash), 0, 20);
}

function sign_in(array $user): void
{
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    $_SESSION['stamp'] = password_stamp($user['password']);
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

/** Sign in from the "remember me" cookie when the session has ended. */
function restore_remembered_user(): void
{
    $parts = explode(':', $_COOKIE[REMEMBER_COOKIE] ?? '');
    if (count($parts) !== 2) return;
    $row = query(
        'SELECT u.*, t.validator_hash FROM auth_tokens t JOIN users u ON u.id = t.user_id
         WHERE t.selector = ? AND t.expires_at > UTC_TIMESTAMP() AND u.is_active = 1',
        [$parts[0]]
    )->fetch();
    if ($row && hash_equals($row['validator_hash'], hash('sha256', $parts[1]))) sign_in($row);
    else forget_this_device();
}
