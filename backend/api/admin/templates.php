<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

header('Content-Type: application/json; charset=utf-8');

// Authenticate user and verify admin role
$user = get_authenticated_user($pdo);
require_admin($user);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $stmt = $pdo->query("SELECT id, title, image_path, settings, created_at FROM templates ORDER BY id DESC");
        $templates = $stmt->fetchAll();
        
        foreach ($templates as &$tpl) {
            $tpl['settings'] = json_decode($tpl['settings'], true);
        }

        echo json_encode(['success' => true, 'templates' => $templates]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database query failed: ' . $e->getMessage()]);
    }
    exit;
}

if ($method === 'POST') {
    $action = $_GET['action'] ?? '';
    $id = intval($_GET['id'] ?? 0);

    if ($action === 'update' && $id > 0) {
        $input = json_decode(file_get_contents('php://input'), true);
        $settings_raw = isset($input['settings']) ? json_encode($input['settings']) : '';

        if (empty($settings_raw)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Settings overlay data is required.']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("UPDATE templates SET settings = ? WHERE id = ?");
            $stmt->execute([$settings_raw, $id]);
            echo json_encode(['success' => true, 'message' => 'Template settings updated successfully!']);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to update template: ' . $e->getMessage()]);
        }
        exit;
    }

    $title = trim($_POST['title'] ?? '');
    $settings_raw = $_POST['settings'] ?? '';

    if (empty($title) || empty($settings_raw)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Title and settings overlay data are required.']);
        exit;
    }

    $settings = json_decode($settings_raw, true);
    if ($settings === null) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Settings overlay must be a valid JSON.']);
        exit;
    }

    if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'A valid template image file is required.']);
        exit;
    }

    $file = $_FILES['image'];
    $allowed_types = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!in_array($file['type'], $allowed_types)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Only JPG and PNG images are allowed.']);
        exit;
    }

    // Set up directories
    $upload_dir = __DIR__ . '/../../uploads/templates/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0777, true);
    }

    $file_ext = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = uniqid('tpl_', true) . '.' . $file_ext;
    $dest_path = $upload_dir . $filename;

    if (move_uploaded_file($file['tmp_name'], $dest_path)) {
        $relative_path = 'uploads/templates/' . $filename;

        try {
            $stmt = $pdo->prepare("INSERT INTO templates (title, image_path, settings) VALUES (?, ?, ?)");
            $stmt->execute([$title, $relative_path, json_encode($settings)]);

            echo json_encode([
                'success' => true,
                'message' => 'Template created successfully!',
                'template' => [
                    'id' => $pdo->lastInsertId(),
                    'title' => $title,
                    'image_path' => $relative_path,
                    'settings' => $settings
                ]
            ]);
        } catch (PDOException $e) {
            // Delete file if DB insert fails
            if (file_exists($dest_path)) {
                unlink($dest_path);
            }
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to save template to database: ' . $e->getMessage()]);
        }
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to write uploaded image.']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
