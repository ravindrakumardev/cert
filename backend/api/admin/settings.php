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
        $stmt = $pdo->prepare("SELECT key_value FROM settings WHERE key_name = 'qr_code'");
        $stmt->execute();
        $setting = $stmt->fetch();
        echo json_encode(['success' => true, 'qr_code' => $setting ? $setting['key_value'] : '']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to fetch settings: ' . $e->getMessage()]);
    }
    exit;
}

if ($method === 'POST') {
    if (isset($_FILES['qr_code'])) {
        $file = $_FILES['qr_code'];
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'svg', 'webp'];

        if (!in_array($ext, $allowed)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Invalid file type. Only JPG, PNG, WEBP, and SVG are allowed.']);
            exit;
        }

        $uploadDir = __DIR__ . '/../../uploads/settings/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $filename = 'qr_' . time() . '.' . $ext;
        $dest = $uploadDir . $filename;

        if (move_uploaded_file($file['tmp_name'], $dest)) {
            $relative_path = 'uploads/settings/' . $filename;
            try {
                $stmt = $pdo->prepare("INSERT INTO settings (key_name, key_value) VALUES ('qr_code', ?) ON DUPLICATE KEY UPDATE key_value = ?");
                $stmt->execute([$relative_path, $relative_path]);
                echo json_encode(['success' => true, 'message' => 'QR Code uploaded successfully!', 'qr_code' => $relative_path]);
            } catch (PDOException $e) {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Failed to save settings: ' . $e->getMessage()]);
            }
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to move uploaded file.']);
        }
    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'No file uploaded.']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
