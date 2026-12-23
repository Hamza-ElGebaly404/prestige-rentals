<?php
// validate.php - server-side validation (regular expressions) and small helper functions.

function validName($v)  { return preg_match('/^[A-Za-z\x{0600}-\x{06FF} ]{3,50}$/u', $v) === 1; }
function validEmail($v) { return preg_match('/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/', $v) === 1; }
function validPhone($v) { return preg_match('/^\+?[0-9]{8,15}$/', $v) === 1; }
function validDate($v) {
    if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $v, $m) !== 1) { return false; }
    return checkdate((int)$m[2], (int)$m[3], (int)$m[1]);   // rejects 31 February etc.
}

// Removes spaces and HTML tags from text sent by the user
function clean($v) { return trim(strip_tags((string)$v)); }

// Reads the JSON sent by the browser
function readJsonBody() {
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : array();
}

// Sends a JSON answer to the browser and stops
function sendJson($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode($data);
    exit;
}

// Returns a list of error messages for a booking (empty list = valid)
function bookingErrors($d) {
    $errors = array();
    if (!is_numeric($d['item_id'])) { $errors[] = 'Please choose a car or yacht.'; }
    if (!validDate($d['start_date'])) { $errors[] = 'Please choose a valid start date.'; }
    if (!validDate($d['end_date'])) { $errors[] = 'Please choose a valid end date.'; }
    if (validDate($d['start_date']) && validDate($d['end_date'])) {
        if ($d['start_date'] < date('Y-m-d')) { $errors[] = 'The start date cannot be in the past.'; }
        if ($d['end_date'] < $d['start_date']) { $errors[] = 'The end date must be after the start date.'; }
    }
    if (!validName($d['name'])) { $errors[] = 'Name must be 3 to 50 letters (no numbers).'; }
    if (!validEmail($d['email'])) { $errors[] = 'Please enter a valid email, for example name@example.com.'; }
    if (!validPhone($d['phone'])) { $errors[] = 'Phone must be 8 to 15 digits, with an optional + at the start.'; }
    return $errors;
}
