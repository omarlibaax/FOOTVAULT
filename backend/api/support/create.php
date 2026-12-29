<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('POST');

// Anyone can ask for help, with or without an account.
$user = current_user();
$recent = array_filter($_SESSION['support_sent'] ?? [], fn($t) => $t > time() - 600);
if (count($recent) >= 5) json_error('You sent several messages already. Wait 10 minutes and try again, or call us.', 429);

$v = new Validator(input());
$name = $v->text('name', 'your name', 2, 120);
$email = $v->email();
$phone = text(input(), 'phone') === '' ? '' : $v->phone();
$topic = $v->oneOf('topic', 'a topic', ['problem', 'order', 'product', 'other']);
$number = strtoupper($v->text('order_number', 'the order number', 0, 30));
$message = $v->text('message', 'your message', 10, 1000);
$v->check();

query(
    'INSERT INTO support_messages (user_id, name, email, phone, topic, order_number, message, page, error_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [$user['id'] ?? null, $name, $email, $phone, $topic, $number, $message, mb_substr(text(input(), 'page'), 0, 200), mb_substr(text(input(), 'error_text'), 0, 300)]
);
$_SESSION['support_sent'] = [...$recent, time()];
json_ok(null, 'Your message was sent to the shop.', 201);
