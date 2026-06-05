<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$cert_id = trim($_GET['id'] ?? '');

if (empty($cert_id)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Certificate ID is required for verification.']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT c.certificate_id, c.recipient_name, c.course_name, c.issue_date, c.image_path, c.created_at,
               t.title as template_title
        FROM certificates c
        JOIN templates t ON c.template_id = t.id
        WHERE c.certificate_id = ?
    ");
    $stmt->execute([$cert_id]);
    $certificate = $stmt->fetch();

    if ($certificate) {
        echo json_encode([
            'success' => true,
            'message' => 'Certificate verified successfully!',
            'certificate' => $certificate
        ]);
    } else {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Certificate not found. Check the code for spelling errors or forgery.'
        ]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database validation query failed: ' . $e->getMessage()]);
}
