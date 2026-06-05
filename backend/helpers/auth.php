<?php
require_once __DIR__ . '/../config/db.php';

// Helper function to get Bearer token from headers
function get_bearer_token() {
    $headers = array_change_key_case(getallheaders(), CASE_LOWER);
    if (isset($headers['authorization'])) {
        if (preg_match('/bearer\s(\S+)/i', $headers['authorization'], $matches)) {
            return $matches[1];
        }
    }
    return null;
}

// Function to authenticate and return user info
function get_authenticated_user($pdo) {
    $token = get_bearer_token();
    if (!$token) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Authorization token is missing.']);
        exit;
    }

    $stmt = $pdo->prepare("
        SELECT u.id, u.name, u.first_name, u.middle_name, u.last_name, u.tech_course, u.mobile_no, u.email, u.role 
        FROM tokens t
        JOIN users u ON t.user_id = u.id
        WHERE t.token = ? AND t.expires_at > NOW()
    ");
    $stmt->execute([$token]);
    $user = $stmt->fetch();

    if (!$user) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid or expired session token.']);
        exit;
    }

    return $user;
}

// Function to enforce admin-only access
function require_admin($user) {
    if ($user['role'] !== 'admin') {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Access denied: Admin permission required.']);
        exit;
    }
}
