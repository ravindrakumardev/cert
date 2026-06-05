<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

header('Content-Type: application/json; charset=utf-8');

$user = get_authenticated_user($pdo);
require_admin($user);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $stmt = $pdo->query("
            SELECT p.id, p.user_id, p.item_type, p.item_name, p.price, p.transaction_id, p.status, p.created_at, p.telegram_link,
                   u.name as user_name, u.email as user_email, u.mobile_no as user_mobile
            FROM payments p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.id DESC
        ");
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
    $payment_id = intval($input['payment_id'] ?? 0);
    $status = trim($input['status'] ?? ''); // 'approved' or 'rejected'
    $telegram_link = trim($input['telegram_link'] ?? '');

    if (!$payment_id || !in_array($status, ['approved', 'rejected'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid payment ID or status.']);
        exit;
    }

    try {
        $stmt = $pdo->prepare("UPDATE payments SET status = ?, telegram_link = ? WHERE id = ?");
        $stmt->execute([$status, $telegram_link, $payment_id]);
        echo json_encode(['success' => true, 'message' => 'Payment status updated to ' . $status . '!']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to update payment status: ' . $e->getMessage()]);
    }
    exit;
}

http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
