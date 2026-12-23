<?php
// lookup.php - returns the bookings of one customer (searched by email) as JSON.
require 'db.php';
require 'validate.php';

$email = isset($_GET['email']) ? clean($_GET['email']) : '';
if (!validEmail($email)) {
    sendJson(array('success' => false, 'errors' => array('Please enter a valid email, for example name@example.com.')), 400);
}

$db = getDB();
$stmt = $db->prepare('SELECT b.id, i.name AS item, b.start_date, b.end_date, b.with_driver, b.total
                      FROM bookings b
                      JOIN customers c ON c.id = b.customer_id
                      JOIN items i ON i.id = b.item_id
                      WHERE c.email = ? ORDER BY b.id DESC');
$stmt->execute(array($email));
sendJson(array('success' => true, 'bookings' => $stmt->fetchAll(PDO::FETCH_ASSOC)));
