<?php
// items.php - returns cars and/or yachts as JSON.
// Example: api/items.php?type=car&max=1000
require 'db.php';
require 'validate.php';

$type = isset($_GET['type']) ? $_GET['type'] : '';
$max  = (isset($_GET['max']) && is_numeric($_GET['max'])) ? (int)$_GET['max'] : 1000000;

$db = getDB();
if ($type === 'car' || $type === 'yacht') {
    $stmt = $db->prepare('SELECT * FROM items WHERE type = ? AND price <= ? ORDER BY price');
    $stmt->execute(array($type, $max));
} else {
    $stmt = $db->prepare('SELECT * FROM items WHERE price <= ? ORDER BY id');
    $stmt->execute(array($max));
}
sendJson($stmt->fetchAll(PDO::FETCH_ASSOC));
