<?php
require __DIR__ . '/../../helpers/bootstrap.php';
require_method('POST');
require_admin();

const MAX_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

$file = $_FILES['image'] ?? null;
if (!is_array($file) || !is_int($file['error'] ?? null)) json_error('Choose an image to upload.', 422);
if (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $file['size'] > MAX_BYTES) json_error('The image must be 5 MB or smaller.', 422);
if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) json_error('The upload did not finish. Try again.', 422);

// The type is read from the file itself. Its name and claimed type are ignored.
$mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
$size = @getimagesize($file['tmp_name']);
if (!isset(IMAGE_TYPES[$mime]) || !$size || $size['mime'] !== $mime) json_error('Upload a JPG, PNG or WebP image.', 422);
if ($size[0] < 200 || $size[1] < 200 || $size[0] > 6000 || $size[1] > 6000) json_error('Images must be between 200 and 6000 pixels on each side.', 422);

$path = 'uploads/products/jersey_' . bin2hex(random_bytes(16)) . '.' . IMAGE_TYPES[$mime];
if (!move_uploaded_file($file['tmp_name'], __DIR__ . '/../../' . $path)) json_error('The image could not be saved. Check that the uploads folder is writable.', 500);

json_ok(['path' => $path], 'Image uploaded.', 201);
