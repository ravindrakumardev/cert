<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$first_name = trim($input['first_name'] ?? '');
$middle_name = trim($input['middle_name'] ?? '');
$last_name = trim($input['last_name'] ?? '');
$tech_course = trim($input['tech_course'] ?? '');
$mobile_no = trim($input['mobile_no'] ?? '');
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if (empty($first_name) || empty($last_name) || empty($tech_course) || empty($mobile_no) || empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Please fill in all required fields.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email address.']);
    exit;
}

if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters.']);
    exit;
}

try {
    // Check if user already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email is already registered.']);
        exit;
    }

    // Assign admin role if this is the first user registered in the database
    $countStmt = $pdo->query("SELECT COUNT(*) FROM users");
    $userCount = $countStmt->fetchColumn();
    $role = ($userCount == 0) ? 'admin' : 'user';

    // Combine name fields
    $name = trim(preg_replace('/\s+/', ' ', "$first_name $middle_name $last_name"));

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $insertStmt = $pdo->prepare("INSERT INTO users (name, first_name, middle_name, last_name, tech_course, mobile_no, email, password, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $insertStmt->execute([$name, $first_name, $middle_name, $last_name, $tech_course, $mobile_no, $email, $hashedPassword, $role]);

    echo json_encode([
        'success' => true,
        'message' => 'User registered successfully!',
        'role' => $role
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Registration failed: ' . $e->getMessage()]);
}
