<?php
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const TEAM_TYPES = ['club', 'national'];
const KIT_TYPES = ['Home', 'Away', 'Third', 'Training', 'Goalkeeper'];
const SURFACES = ['FG', 'AG', 'SG', 'TF', 'IC'];

/** S to XXL first, then numbers ("EU 40" before "EU 42.5"), then anything else by name. */
function compare_sizes(string $a, string $b): int
{
    $rank = function (string $s): array {
        $i = array_search($s, SIZES, true);
        if ($i !== false) return [0, $i, $s];
        return preg_match('/\d+(\.\d+)?/', $s, $m) ? [1, (float) $m[0], $s] : [2, 0, $s];
    };
    return $rank($a) <=> $rank($b);
}
const MAX_PER_LINE = 10;

/** Decoded JSON request body. */
function input(): array
{
    static $data = null;
    if ($data === null) {
        $raw = file_get_contents('php://input') ?: '';
        $data = $raw === '' ? [] : json_decode($raw, true);
        if (!is_array($data)) json_error('The request body is not valid JSON.', 400);
    }
    return $data;
}

/** Trimmed text from an array; control characters are removed. */
function text(array $src, string $key): string
{
    $v = $src[$key] ?? '';
    if (!is_scalar($v)) return '';
    return trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', (string) $v) ?? '');
}

/** Whole number, or null when it is missing or not a whole number. */
function whole(mixed $v): ?int
{
    if (is_bool($v) || !is_scalar($v)) return null;
    $n = filter_var($v, FILTER_VALIDATE_INT);
    return $n === false ? null : $n;
}

/** Money rounded to cents, or null when it is not a plain number. */
function money(mixed $v): ?float
{
    if (!is_scalar($v) || !is_numeric($v)) return null;
    $n = round((float) $v, 2);
    return is_finite($n) && $n >= 0 && $n < 1000000 ? $n : null;
}

function id_param(string $key = 'id'): int
{
    $id = whole($_GET[$key] ?? null);
    if ($id === null || $id < 1) json_error("A valid $key is required.", 422);
    return $id;
}

/** Collects field errors, then stops the request with all of them at once. */
final class Validator
{
    public array $errors = [];

    public function __construct(private array $data) {}

    public function text(string $key, string $label, int $min, int $max): string
    {
        $v = text($this->data, $key);
        $len = mb_strlen($v);
        if ($len === 0 && $min > 0) $this->errors[$key] = "Enter $label.";
        elseif ($len < $min) $this->errors[$key] = ucfirst($label) . " needs at least $min characters.";
        elseif ($len > $max) $this->errors[$key] = ucfirst($label) . " can be at most $max characters.";
        return $v;
    }

    public function email(string $key = 'email'): string
    {
        $v = mb_strtolower(text($this->data, $key));
        if (!filter_var($v, FILTER_VALIDATE_EMAIL) || strlen($v) > 190) $this->errors[$key] = 'Enter a valid email address.';
        return $v;
    }

    public function phone(string $key = 'phone'): string
    {
        $v = text($this->data, $key);
        $digits = strlen(preg_replace('/\D/', '', $v));
        if (!preg_match('/^\+?[0-9 ()\-.]+$/', $v) || $digits < 7 || $digits > 15) $this->errors[$key] = 'Enter a valid phone number.';
        return $v;
    }

    /** Passwords are never trimmed. bcrypt reads only the first 72 bytes. */
    public function newPassword(string $key, string $confirmKey): string
    {
        $v = is_string($this->data[$key] ?? null) ? $this->data[$key] : '';
        if (strlen($v) < 8) $this->errors[$key] = 'Use at least 8 characters.';
        elseif (strlen($v) > 72) $this->errors[$key] = 'Use at most 72 characters.';
        elseif (!preg_match('/[A-Za-z]/', $v) || !preg_match('/\d/', $v)) $this->errors[$key] = 'Use at least one letter and one number.';
        if ($v !== ($this->data[$confirmKey] ?? null)) $this->errors[$confirmKey] = 'The passwords do not match.';
        return $v;
    }

    public function oneOf(string $key, string $label, array $allowed): string
    {
        $v = text($this->data, $key);
        if (!in_array($v, $allowed, true)) $this->errors[$key] = "Choose $label.";
        return $v;
    }

    public function check(): void
    {
        if ($this->errors) json_error('Please check the highlighted fields.', 422, $this->errors);
    }
}
