<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT key_value FROM settings WHERE key_name = 'qr_code'");
    $stmt->execute();
    $setting = $stmt->fetch();
    echo json_encode(['success' => true, 'qr_code' => $setting ? $setting['key_value'] : '']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database query failed: ' . $e->getMessage()]);
}
