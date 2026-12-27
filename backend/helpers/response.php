<?php
/**
 * Every response has the same shape:
 *   { "success": true,  "message": "...", "data": ... }
 *   { "success": false, "message": "...", "errors": { "field": "..." } }
 *
 * Text is escaped on output: JSON_HEX_* makes the JSON safe even if it ends up
 * inside HTML, and React escapes whatever it renders.
 */
function json_response(array $body, int $status): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function json_ok(mixed $data = null, string $message = '', int $status = 200): never
{
    json_response(['success' => true, 'message' => $message, 'data' => $data], $status);
}

function json_error(string $message, int $status = 400, array $errors = [], array $extra = []): never
{
    json_response(['success' => false, 'message' => $message, 'errors' => (object) $errors] + $extra, $status);
}
