<?php

require __DIR__ . "/../config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    exit();
}

header("Content-Type: application/json");

$redis = new Redis();
$redis->connect(constant("REDIS_HOST"), constant("REDIS_PORT"));

// Validate the request
try {
    if (!isset($_POST["response"])) {
        throw new Exception("Missing response");
    }

    if (strlen($_POST["response"]) > 128) {
        throw new Exception("Maximum response length exceeded");
    }

    // The response is in "id.nonce" format
    list($id, $nonce) = explode(".", $_POST["response"], 2);
}
catch (Exception $e) {
    http_response_code(400);
    exit(json_encode(["success" => false, "error" => "Bad request"]));
}

$key = constant("KEY_PREFIX") . $id;

// Atomically fetch and delete the challenge to prevent race conditions
$ret = $redis->multi()
    ->get($key)
    ->del($key)
    ->exec();

$ip = $ret[0];

// Check if the challenge ID exists
if ($ip === false) {
    exit(json_encode(["success" => false, "error" => "Invalid response"]));
}

// Check if the client IP matches with the response IP if given
if (isset($_POST["remoteip"]) && ($_POST["remoteip"] !== $ip)) {
    exit(json_encode(["success" => false, "error" => "Invalid IP"]));
}

// Verify proof-of-work: sha(id + nonce)
$hash = hash("sha256", $id . $nonce, true);

$fullBytes = intdiv(constant("DIFFICULTY"), 8);
$remainingBits = constant("DIFFICULTY") % 8;

$valid = true;

// Check if the full bytes meet the difficulty
for ($i = 0; $i < $fullBytes; $i++) {
    if ($hash[$i] !== "\0") {
        $valid = false;
        break;
    }
}

// Check if the remaining bits meet the difficulty
if ($valid && ($remainingBits > 0)) {
    $mask = 0xFF << (8 - $remainingBits);
    $valid = (ord($hash[$fullBytes]) & $mask) === 0;
}

if (!$valid) {
    exit(json_encode(["success" => false, "error" => "Invalid response"]));
}

echo json_encode(["success" => true]);
