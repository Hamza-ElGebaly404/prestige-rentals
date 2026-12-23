<?php
// db.php - connects to the SQLite database and creates the tables the first time.

function getDB() {
    $folder = __DIR__ . '/../data';
    if (!is_dir($folder)) {
        mkdir($folder, 0777, true);
    }
    $pdo = new PDO('sqlite:' . $folder . '/rental.db');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA foreign_keys = ON');
    createTables($pdo);
    return $pdo;
}

function createTables($pdo) {
    // Same tables as database/schema.sql
    $pdo->exec('CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, name TEXT NOT NULL,
        price INTEGER NOT NULL, info TEXT NOT NULL, image TEXT NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE, phone TEXT NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL REFERENCES customers(id),
        item_id INTEGER NOT NULL REFERENCES items(id),
        start_date TEXT NOT NULL, end_date TEXT NOT NULL,
        with_driver INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL, created_at TEXT NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL,
        message TEXT NOT NULL, created_at TEXT NOT NULL)');

    // Add the fleet only if the items table is empty
    $count = $pdo->query('SELECT COUNT(*) FROM items')->fetchColumn();
    if ($count == 0) {
        $fleet = array(
            array('car', 'Lamborghini Huracan', 1400, '640 hp, 2 seats', 'images/lamborghini'),
            array('car', 'Ferrari 488', 1500, '670 hp, 2 seats', 'images/ferrari'),
            array('car', 'Porsche 911 Turbo', 900, '580 hp, 4 seats', 'images/porsche'),
            array('car', 'Rolls-Royce Ghost', 1800, '563 hp, 5 seats', 'images/rolls-royce'),
            array('yacht', 'Azimut 55', 2500, '55 ft, 12 guests', 'images/azimut'),
            array('yacht', 'Sunseeker 74', 4500, '74 ft, 14 guests', 'images/sunseeker'),
            array('yacht', 'Princess 85', 6000, '85 ft, 18 guests', 'images/princess')
        );
        $stmt = $pdo->prepare('INSERT INTO items (type, name, price, info, image) VALUES (?, ?, ?, ?, ?)');
        foreach ($fleet as $row) {
            $stmt->execute($row);
        }
    }
}
