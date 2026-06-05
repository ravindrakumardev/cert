<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

header('Content-Type: application/json; charset=utf-8');

$user = get_authenticated_user($pdo);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $stmt = $pdo->prepare("
            SELECT id, item_type, item_name, price, transaction_id, status, created_at, telegram_link
            FROM payments
            WHERE user_id = ?
            ORDER BY id DESC
        ");
        $stmt->execute([$user['id']]);
        $payments = $stmt->fetchAll();
        echo json_encode(['success' => true, 'payments' => $payments]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database query failed: ' . $e->getMessage()]);
    }
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $item_type = trim($input['item_type'] ?? '');
    $item_name = trim($input['item_name'] ?? '');
    $price = trim($input['price'] ?? '');
    $transaction_id = trim($input['transaction_id'] ?? '');

    if (empty($item_type) || empty($item_name) || empty($price) || empty($transaction_id)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'All payment fields are required (item details and UTR/Transaction ID).']);
        exit;
    }

    if (!in_array($item_type, ['course', 'internship', 'resource'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid item type.']);
        exit;
    }

    try {
        $checkStmt = $pdo->prepare("SELECT id FROM payments WHERE transaction_id = ?");
        $checkStmt->execute([$transaction_id]);
        if ($checkStmt->fetch()) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'This Transaction ID / UTR has already been submitted.']);
            exit;
        }

        $stmt = $pdo->prepare("
            INSERT INTO payments (user_id, item_type, item_name, price, transaction_id, status)
            VALUES (?, ?, ?, ?, ?, 'pending')
        ");
        $stmt->execute([$user['id'], $item_type, $item_name, $price, $transaction_id]);
        
        echo json_encode(['success' => true, 'message' => 'Payment details submitted successfully! The admin will review it shortly.']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to save payment record: ' . $e->getMessage()]);
    }
    exit;
}

http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
