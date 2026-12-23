<?php
// contact.php - receives a contact message (JSON), validates it and saves it.
require 'db.php';
require 'validate.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(array('success' => false, 'errors' => array('Use POST to send a message.')), 405);
}

$body = readJsonBody();
$name    = isset($body['name']) ? clean($body['name']) : '';
$email   = isset($body['email']) ? clean($body['email']) : '';
$message = isset($body['message']) ? clean($body['message']) : '';

$errors = array();
if (!validName($name))   { $errors[] = 'Name must be 3 to 50 letters (no numbers).'; }
if (!validEmail($email)) { $errors[] = 'Please enter a valid email, for example name@example.com.'; }
if (mb_strlen($message, 'UTF-8') < 10 || mb_strlen($message, 'UTF-8') > 500) { $errors[] = 'Message must be between 10 and 500 characters.'; }

if (count($errors) > 0) {
    sendJson(array('success' => false, 'errors' => $errors), 400);
}

$db = getDB();
$stmt = $db->prepare('INSERT INTO messages (name, email, message, created_at) VALUES (?, ?, ?, ?)');
$stmt->execute(array($name, $email, $message, date('Y-m-d H:i:s')));
sendJson(array('success' => true));
