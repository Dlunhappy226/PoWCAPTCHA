<?php

// Redis settings (requires phpredis extention)
define("REDIS_HOST", "127.0.0.1");
define("REDIS_PORT", 6379);
define("KEY_PREFIX", "powcaptcha:");

// Proof-of-work difficulty; higher values increase CPU cost
define("DIFFICULTY", 22);

// Challenge expiration in seconds
define("EXPIRES", 120);

// Use HTTP_X_FORWARDED_FOR if running behind a reverse proxy
define("REMOTE_IP", $_SERVER["REMOTE_ADDR"]);
