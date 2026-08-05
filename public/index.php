<?php

use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Determine if the application is under maintenance...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Auto Loader...
if (file_exists(__DIR__.'/../vendor/autoload.php')) {
    require __DIR__.'/../vendor/autoload.php';
}

// Bootstrap Laravel and handle the request...
if (file_exists(__DIR__.'/../bootstrap/app.php')) {
    $app = require_once __DIR__.'/../bootstrap/app.php';

    $kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

    $response = $kernel->handle(
        $request = Request::capture()
    )->send();

    $kernel->terminate($request, $response);
} else {
    // Fallback static server if running without full composer vendor
    $uri = urldecode(
        parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)
    );

    if ($uri !== '/' && file_exists(__DIR__.$uri)) {
        return false;
    }

    $page = trim($uri, '/');
    if (empty($page)) {
        $page = 'index.html';
    } else if (!str_ends_with($page, '.html') && file_exists(__DIR__.'/'.$page.'.html')) {
        $page = $page.'.html';
    }

    if (file_exists(__DIR__.'/'.$page)) {
        $mime = match (pathinfo($page, PATHINFO_EXTENSION)) {
            'css' => 'text/css',
            'js' => 'application/javascript',
            'png' => 'image/png',
            'jpg', 'jpeg' => 'image/jpeg',
            'svg' => 'image/svg+xml',
            'html' => 'text/html; charset=UTF-8',
            default => 'text/plain'
        };
        header('Content-Type: '.$mime);
        readfile(__DIR__.'/'.$page);
        exit;
    }

    header('Content-Type: text/html; charset=UTF-8');
    readfile(__DIR__.'/index.html');
}
