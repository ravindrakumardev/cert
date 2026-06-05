<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/download_fonts.php';

header('Content-Type: application/json; charset=utf-8');

$user = get_authenticated_user($pdo);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        if ($user['role'] === 'admin') {
            $stmt = $pdo->query("
                SELECT c.id, c.certificate_id, c.recipient_name, c.course_name, c.issue_date, c.image_path, c.created_at,
                       u.name as user_name, u.email as user_email, t.title as template_title
                FROM certificates c
                JOIN users u ON c.user_id = u.id
                JOIN templates t ON c.template_id = t.id
                ORDER BY c.id DESC
            ");
        } else {
            $stmt = $pdo->prepare("
                SELECT c.id, c.certificate_id, c.recipient_name, c.course_name, c.issue_date, c.image_path, c.created_at,
                       t.title as template_title
                FROM certificates c
                JOIN templates t ON c.template_id = t.id
                WHERE c.user_id = ?
                ORDER BY c.id DESC
            ");
            $stmt->execute([$user['id']]);
        }
        $certs = $stmt->fetchAll();
        echo json_encode(['success' => true, 'certificates' => $certs]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database query failed: ' . $e->getMessage()]);
    }
    exit;
}

if ($method === 'POST') {
    require_admin($user);

    $input = json_decode(file_get_contents('php://input'), true);

    $user_id = intval($input['user_id'] ?? 0);
    $template_id = intval($input['template_id'] ?? 0);
    $recipient_name = trim($input['recipient_name'] ?? '');
    $course_name = trim($input['course_name'] ?? '');
    $issue_date = trim($input['issue_date'] ?? date('Y-m-d'));

    if (!$user_id || !$template_id || empty($recipient_name) || empty($course_name)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Please provide all details: user, template, student name, and course name.']);
        exit;
    }

    try {
        // Confirm target user exists
        $user_stmt = $pdo->prepare("SELECT name FROM users WHERE id = ?");
        $user_stmt->execute([$user_id]);
        if (!$user_stmt->fetch()) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Target user does not exist.']);
            exit;
        }

        // Fetch template configuration
        $tpl_stmt = $pdo->prepare("SELECT image_path, settings FROM templates WHERE id = ?");
        $tpl_stmt->execute([$template_id]);
        $template = $tpl_stmt->fetch();

        if (!$template) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Template configuration not found.']);
            exit;
        }

        $settings = json_decode($template['settings'], true);
        $template_img_path = __DIR__ . '/../../' . $template['image_path'];

        if (!file_exists($template_img_path)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Template image file not found on disk.']);
            exit;
        }

        // Download fonts dynamically if they don't exist
        ensure_fonts_exist();

        // Unique Certificate Reference
        $cert_id = 'CERT-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));

        // Load template with GD
        $img_data = file_get_contents($template_img_path);
        $image = imagecreatefromstring($img_data);
        if (!$image) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to initialize image rendering. GD library might be failing to parse the template.']);
            exit;
        }

        $width = imagesx($image);
        $height = imagesy($image);

        $font_dir = __DIR__ . '/../../fonts/';
        $fonts = [
            'serif' => $font_dir . 'PlayfairDisplay-Bold.ttf',
            'sans' => $font_dir . 'Montserrat-Regular.ttf',
            'sans-bold' => $font_dir . 'Montserrat-Bold.ttf'
        ];

        // Format date dynamically
        $formatted_date = date('F j, Y', strtotime($issue_date));

        $elements = [
            'name' => [
                'text' => $recipient_name,
                'font' => $fonts['serif']
            ],
            'course' => [
                'text' => $course_name,
                'font' => $fonts['sans-bold']
            ],
            'date' => [
                'text' => $formatted_date,
                'font' => $fonts['sans']
            ],
            'cert_id' => [
                'text' => $cert_id,
                'font' => $fonts['sans']
            ]
        ];

        foreach ($elements as $key => $element) {
            if (isset($settings[$key])) {
                $cfg = $settings[$key];
                $x_pct = floatval($cfg['x']);
                $y_pct = floatval($cfg['y']);
                $size = intval($cfg['size']);
                $color_hex = $cfg['color'] ?? '#1e293b'; // Default to slate-800
                $align = $cfg['align'] ?? 'center';

                // Calculate actual coordinates based on original template resolution
                $pixel_x = intval(($x_pct / 100) * $width);
                $pixel_y = intval(($y_pct / 100) * $height);

                $gd_color = hex_to_gd_color($image, $color_hex);

                // Use falling fallback fonts if Google Font files are missing
                $font_path = file_exists($element['font']) ? $element['font'] : (file_exists($fonts['sans']) ? $fonts['sans'] : null);

                if ($font_path) {
                    if ($align === 'center') {
                        $bbox = imagettfbbox($size, 0, $font_path, $element['text']);
                        $text_width = $bbox[2] - $bbox[0];
                        $pixel_x = intval($pixel_x - ($text_width / 2));
                    }
                    imagettftext($image, $size, 0, $pixel_x, $pixel_y, $gd_color, $font_path, $element['text']);
                } else {
                    // Fail gracefully with imagestring if GD/TTF lacks font loading capabilities
                    $font_size = 5; // Built-in font size
                    $pixel_x = intval($pixel_x - (strlen($element['text']) * 3));
                    imagestring($image, $font_size, $pixel_x, $pixel_y, $element['text'], $gd_color);
                }
            }
        }
        // --- QR CODE GENERATION & STAMP ---
        $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https" : "http";
        $host = $_SERVER['HTTP_HOST'];
        $verify_url = $protocol . "://" . $host . "/interenship/verify?id=" . $cert_id;
        $qr_api_url = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" . urlencode($verify_url);

        // Fetch position from settings, default to X: 12%, Y: 85%, Size: 120
        $qr_cfg = $settings['qr_code'] ?? ['x' => 12, 'y' => 85, 'size' => 120];
        $qr_x_pct = floatval($qr_cfg['x']);
        $qr_y_pct = floatval($qr_cfg['y']);
        $target_qr_w = intval($qr_cfg['size']);
        $target_qr_h = $target_qr_w;

        // Calculate starting X and Y based on center point
        $dest_qr_x = intval(($qr_x_pct / 100) * $width - ($target_qr_w / 2));
        $dest_qr_y = intval(($qr_y_pct / 100) * $height - ($target_qr_h / 2));

        $opts = [
            "http" => [
                "method" => "GET",
                "header" => "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)\r\n"
            ]
        ];
        $context = stream_context_create($opts);
        $qr_data = @file_get_contents($qr_api_url, false, $context);
        if ($qr_data) {
            $qr_img = @imagecreatefromstring($qr_data);
            if ($qr_img) {
                $qr_w = imagesx($qr_img);
                $qr_h = imagesy($qr_img);
                imagecopyresampled($image, $qr_img, $dest_qr_x, $dest_qr_y, 0, 0, $target_qr_w, $target_qr_h, $qr_w, $qr_h);
                imagedestroy($qr_img);
            }
        }

        // --- BARCODE GENERATION & STAMP ---
        $barcode_api_url = "https://bwipjs-api.metafloor.com/?bcid=code128&text=" . urlencode($cert_id) . "&scale=2&rotate=N&includetext";

        // Fetch position from settings, default to X: 75%, Y: 87%, Size (Width): 220
        $bc_cfg = $settings['barcode'] ?? ['x' => 75, 'y' => 87, 'size' => 220];
        $bc_x_pct = floatval($bc_cfg['x']);
        $bc_y_pct = floatval($bc_cfg['y']);
        $target_bc_w = intval($bc_cfg['size']);
        $target_bc_h = intval($target_bc_w * 0.3); // Maintain height ratio of approx 30% of width

        // Calculate starting X and Y based on center point
        $dest_bc_x = intval(($bc_x_pct / 100) * $width - ($target_bc_w / 2));
        $dest_bc_y = intval(($bc_y_pct / 100) * $height - ($target_bc_h / 2));

        $barcode_data = @file_get_contents($barcode_api_url, false, $context);
        if ($barcode_data) {
            $barcode_img = @imagecreatefromstring($barcode_data);
            if ($barcode_img) {
                $bc_w = imagesx($barcode_img);
                $bc_h = imagesy($barcode_img);
                imagecopyresampled($image, $barcode_img, $dest_bc_x, $dest_bc_y, 0, 0, $target_bc_w, $target_bc_h, $bc_w, $bc_h);
                imagedestroy($barcode_img);
            }
        }

        // Setup destination directory
        $output_dir = __DIR__ . '/../../uploads/certificates/';
        if (!is_dir($output_dir)) {
            mkdir($output_dir, 0777, true);
        }

        $filename = 'cert_' . $cert_id . '.png';
        $dest_path = $output_dir . $filename;

        // Save image as PNG
        if (imagepng($image, $dest_path)) {
            imagedestroy($image);
            $relative_path = 'uploads/certificates/' . $filename;

            // Store in DB
            $stmt = $pdo->prepare("
                INSERT INTO certificates (certificate_id, user_id, template_id, recipient_name, course_name, issue_date, image_path)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([$cert_id, $user_id, $template_id, $recipient_name, $course_name, $issue_date, $relative_path]);

            echo json_encode([
                'success' => true,
                'message' => 'Certificate created and saved!',
                'certificate' => [
                    'id' => $pdo->lastInsertId(),
                    'certificate_id' => $cert_id,
                    'recipient_name' => $recipient_name,
                    'course_name' => $course_name,
                    'issue_date' => $issue_date,
                    'image_path' => $relative_path
                ]
            ]);
        } else {
            imagedestroy($image);
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to render dynamic certificate image.']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database operation failed: ' . $e->getMessage()]);
    }
    exit;
}

http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Method not allowed.']);

function hex_to_gd_color($image, $hex) {
    $hex = str_replace('#', '', $hex);
    if (strlen($hex) == 3) {
        $r = hexdec(substr($hex, 0, 1) . substr($hex, 0, 1));
        $g = hexdec(substr($hex, 1, 1) . substr($hex, 1, 1));
        $b = hexdec(substr($hex, 2, 1) . substr($hex, 2, 1));
    } else {
        $r = hexdec(substr($hex, 0, 2));
        $g = hexdec(substr($hex, 2, 2));
        $b = hexdec(substr($hex, 4, 2));
    }
    return imagecolorallocate($image, $r, $g, $b);
}
