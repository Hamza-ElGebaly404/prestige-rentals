<?php
// items_xml.php - returns the featured items as XML (3 cars and 2 yachts).
require 'db.php';

$db = getDB();
$cars   = $db->query("SELECT * FROM items WHERE type = 'car' ORDER BY id LIMIT 3")->fetchAll(PDO::FETCH_ASSOC);
$yachts = $db->query("SELECT * FROM items WHERE type = 'yacht' ORDER BY id LIMIT 2")->fetchAll(PDO::FETCH_ASSOC);

header('Content-Type: application/xml; charset=UTF-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n<items>\n";
foreach (array_merge($cars, $yachts) as $row) {
    echo "  <item>\n";
    foreach (array('id', 'type', 'name', 'price', 'info', 'image') as $field) {
        echo "    <$field>" . htmlspecialchars($row[$field], ENT_XML1) . "</$field>\n";
    }
    echo "  </item>\n";
}
echo "</items>\n";
