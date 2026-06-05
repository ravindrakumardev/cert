<?php

function ensure_fonts_exist() {
    $font_dir = __DIR__ . '/../fonts/';
    if (!is_dir($font_dir)) {
        mkdir($font_dir, 0777, true);
    }

    // Direct raw links to fonts in GitHub repositories
    $fonts = [
        'Montserrat-Regular.ttf' => 'https://raw.githubusercontent.com/JulietaUla/Montserrat/master/fonts/ttf/Montserrat-Regular.ttf',
        'Montserrat-Bold.ttf' => 'https://raw.githubusercontent.com/JulietaUla/Montserrat/master/fonts/ttf/Montserrat-Bold.ttf',
        'PlayfairDisplay-Bold.ttf' => 'https://raw.githubusercontent.com/stonith404/gradely2/master/assets/fonts/PlayfairDisplay-Bold.ttf'
    ];

    foreach ($fonts as $filename => $url) {
        $dest = $font_dir . $filename;
        if (!file_exists($dest)) {
            // Attempt download using stream context to simulate a browser request
            $opts = [
                "http" => [
                    "method" => "GET",
                    "header" => "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)\r\n"
                ]
            ];
            $context = stream_context_create($opts);
            $font_content = @file_get_contents($url, false, $context);
            
            if ($font_content !== false) {
                file_put_contents($dest, $font_content);
            }
        }
    }
}
