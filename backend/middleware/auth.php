<?php
/** The signed-in user, or null. Blocked users and changed passwords end the session. */
function current_user(): ?array
{
    static $user = false;
    if ($user !== false) return $user;

    if (empty($_SESSION['user_id'])) restore_remembered_user();
    if (empty($_SESSION['user_id'])) return $user = null;

    $row = query('SELECT * FROM users WHERE id = ? AND is_active = 1', [$_SESSION['user_id']])->fetch();
    if (!$row || !hash_equals(password_stamp($row['password']), $_SESSION['stamp'] ?? '')) {
        unset($_SESSION['user_id'], $_SESSION['stamp']);
        return $user = null;
    }
    return $user = $row;
}

function require_user(): array
{
    return current_user() ?? json_error('Please sign in to continue.', 401);
}

function require_admin(): array
{
    $user = require_user();
    if ($user['role'] !== 'admin') json_error('Only administrators can do this.', 403);
    return $user;
}

/** The parts of a user that are safe to send to the browser. */
function public_user(array $u): array
{
    return [
        'id' => (int) $u['id'], 'full_name' => $u['full_name'], 'email' => $u['email'],
        'phone' => $u['phone'], 'role' => $u['role'], 'created_at' => $u['created_at'],
    ];
}
