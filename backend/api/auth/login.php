<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('POST');

const MAX_FAILS_PER_EMAIL = 5;
const MAX_FAILS_PER_IP = 30;

$data = input();
$email = mb_strtolower(text($data, 'email'));
$password = is_string($data['password'] ?? null) ? $data['password'] : '';
if ($email === '' || $password === '') {
    json_error('Enter your email and password.', 422);
}
$ip = $_SERVER['REMOTE_ADDR'] ?? '';

query('DELETE FROM login_attempts WHERE attempted_at < NOW() - INTERVAL 15 MINUTE');
$byEmail = (int) query('SELECT COUNT(*) FROM login_attempts WHERE email = ? AND ip_address = ?', [$email, $ip])->fetchColumn();
$byIp = (int) query('SELECT COUNT(*) FROM login_attempts WHERE ip_address = ?', [$ip])->fetchColumn();
if ($byEmail >= MAX_FAILS_PER_EMAIL || $byIp >= MAX_FAILS_PER_IP) {
    json_error('Too many failed sign-ins. Wait 15 minutes and try again.', 429);
}

$user = query('SELECT * FROM users WHERE email = ?', [$email])->fetch();
// Unknown emails are checked against a dummy hash so both cases take the same time.
$hash = $user['password'] ?? '$2y$10$wBccxzm5359JTHI2MdFnn.GLY.r6YRRT7f42K2oWt2KuLNwAyInYK';
if (!password_verify($password, $hash) || !$user) {
    query('INSERT INTO login_attempts (email, ip_address) VALUES (?, ?)', [mb_substr($email, 0, 190), $ip]);
    json_error('The email or password is not correct.', 401);
}
if (!$user['is_active']) {
    json_error('This account is blocked. Contact the store for help.', 403);
}

query('DELETE FROM login_attempts WHERE email = ? AND ip_address = ?', [$email, $ip]);
if (password_needs_rehash($user['password'], PASSWORD_DEFAULT)) {
    $user['password'] = password_hash($password, PASSWORD_DEFAULT);
    query('UPDATE users SET password = ? WHERE id = ?', [$user['password'], $user['id']]);
}
sign_in($user);
if (!empty($data['remember'])) remember_user((int) $user['id']);

json_ok(['user' => public_user($user), 'csrf_token' => csrf_token()], 'You are signed in.');
