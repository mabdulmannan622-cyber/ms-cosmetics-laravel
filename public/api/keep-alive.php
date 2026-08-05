<?php

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$supabase_url = 'https://kyubojrkltexsyizimrc.supabase.co/rest/v1/';
$supabase_key = 'sb_publishable__QhQL9IjjeDQeiGCApNhhQ_AUGx4eEm';

$status = 'healthy';
$db_status = 'unknown';

// Send lightweight HTTP GET to Supabase REST API to keep cluster warm
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $supabase_url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'apikey: ' . $supabase_key,
    'Authorization: Bearer ' . $supabase_key
]);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($http_code >= 200 && $http_code < 400) {
    $db_status = 'active';
} else {
    $db_status = 'pinged_code_' . $http_code;
}

echo json_encode([
    'status' => 'ok',
    'service' => 'MS-Cosmetics-Laravel',
    'timestamp' => date('c'),
    'supabase_db' => $db_status,
    'message' => 'Keep-alive ping successful. Render and Supabase remain active.'
], JSON_PRETTY_PRINT);
