<?php

require __DIR__ . "/../config.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    exit();
}

header("Content-Type: application/json");

$redis = new Redis();
$redis->connect(constant("REDIS_HOST"), constant("REDIS_PORT"));

$id = bin2hex(random_bytes(16));
$key = constant("KEY_PREFIX") . $id;

$redis->set($key, constant("REMOTE_IP"), constant("EXPIRES"));

$response = array(
    "id" => $id,
    "difficulty" => constant("DIFFICULTY"),
    "expires" => constant("EXPIRES")
);

echo json_encode($response);
