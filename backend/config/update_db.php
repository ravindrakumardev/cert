<?php
require_once __DIR__ . '/db.php';

try {
    // 1. Add new columns to users table if they don't exist
    $cols = ['first_name', 'middle_name', 'last_name', 'tech_course', 'mobile_no'];
    foreach ($cols as $col) {
        $stmt = $pdo->query("SHOW COLUMNS FROM `users` LIKE '$col'");
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE `users` ADD COLUMN `$col` VARCHAR(255) DEFAULT NULL");
            echo "Added column '$col' to 'users' table.\n";
        }
    }

    // 2. Create payments table
    $pdo->exec("CREATE TABLE IF NOT EXISTS `payments` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `user_id` INT NOT NULL,
        `item_type` ENUM('course', 'internship', 'resource') NOT NULL,
        `item_name` VARCHAR(255) NOT NULL,
        `price` VARCHAR(50) NOT NULL,
        `transaction_id` VARCHAR(100) NOT NULL,
        `status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        `telegram_link` VARCHAR(255) DEFAULT NULL,
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");
    echo "Table 'payments' verified/created.\n";

    // Alter payments table to add telegram_link if it doesn't exist yet
    $stmt = $pdo->query("SHOW COLUMNS FROM `payments` LIKE 'telegram_link'");
    if (!$stmt->fetch()) {
        $pdo->exec("ALTER TABLE `payments` ADD COLUMN `telegram_link` VARCHAR(255) DEFAULT NULL");
        echo "Added column 'telegram_link' to 'payments' table.\n";
    }

    // 3. Create settings table
    $pdo->exec("CREATE TABLE IF NOT EXISTS `settings` (
        `key_name` VARCHAR(50) PRIMARY KEY,
        `key_value` TEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");
    echo "Table 'settings' verified/created.\n";

    // 4. Insert default settings
    $stmt = $pdo->prepare("SELECT key_value FROM settings WHERE key_name = 'qr_code'");
    $stmt->execute();
    if (!$stmt->fetch()) {
        $pdo->exec("INSERT INTO settings (key_name, key_value) VALUES ('qr_code', '')");
        echo "Inserted default settings.\n";
    }



    echo "Database migration successfully completed!\n";
} catch (PDOException $e) {
    echo "Database migration error: " . $e->getMessage() . "\n";
}
