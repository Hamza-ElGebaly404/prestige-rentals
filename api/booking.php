<?php
// booking.php - receives a booking (JSON), validates it, calculates the price and saves it.
require 'db.php';
require 'validate.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(array('success' => false, 'errors' => array('Use POST to send a booking.')), 405);
}

$body = readJsonBody();
$d = array(
    'item_id'    => isset($body['item_id']) ? $body['item_id'] : '',
    'start_date' => isset($body['start_date']) ? clean($body['start_date']) : '',
    'end_date'   => isset($body['end_date']) ? clean($body['end_date']) : '',
    'with_driver'=> !empty($body['with_driver']) ? 1 : 0,
    'name'       => isset($body['name']) ? clean($body['name']) : '',
    'email'      => isset($body['email']) ? clean($body['email']) : '',
    'phone'      => isset($body['phone']) ? clean($body['phone']) : ''
);

$errors = bookingErrors($d);
$db = getDB();

// Find the item
$item = false;
if (is_numeric($d['item_id'])) {
    $stmt = $db->prepare('SELECT * FROM items WHERE id = ?');
    $stmt->execute(array((int)$d['item_id']));
    $item = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$item) { $errors[] = 'This car or yacht does not exist.'; }
}

// Check that the item is free on these dates
if ($item && count($errors) === 0) {
    $stmt = $db->prepare('SELECT COUNT(*) FROM bookings WHERE item_id = ? AND start_date <= ? AND end_date >= ?');
    $stmt->execute(array($item['id'], $d['end_date'], $d['start_date']));
    if ($stmt->fetchColumn() > 0) {
        $errors[] = 'Sorry, this item is already booked on these dates. Please choose other dates.';
    }
}

if (count($errors) > 0) {
    sendJson(array('success' => false, 'errors' => $errors), 400);
}

// Calculate the price on the server (do not trust the browser)
$days  = (int)((strtotime($d['end_date']) - strtotime($d['start_date'])) / 86400) + 1;
$daily = $item['price'] + ($d['with_driver'] ? 200 : 0);
$total = $days * $daily;

// Save the customer (new or existing) and the booking
$stmt = $db->prepare('SELECT id FROM customers WHERE email = ?');
$stmt->execute(array($d['email']));
$customerId = $stmt->fetchColumn();
if ($customerId) {
    $stmt = $db->prepare('UPDATE customers SET name = ?, phone = ? WHERE id = ?');
    $stmt->execute(array($d['name'], $d['phone'], $customerId));
} else {
    $stmt = $db->prepare('INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)');
    $stmt->execute(array($d['name'], $d['email'], $d['phone']));
    $customerId = $db->lastInsertId();
}
$stmt = $db->prepare('INSERT INTO bookings (customer_id, item_id, start_date, end_date, with_driver, total, created_at)
                      VALUES (?, ?, ?, ?, ?, ?, ?)');
$stmt->execute(array($customerId, $item['id'], $d['start_date'], $d['end_date'], $d['with_driver'], $total, date('Y-m-d H:i:s')));

sendJson(array('success' => true, 'booking_id' => $db->lastInsertId(), 'item' => $item['name'], 'days' => $days, 'total' => $total));
