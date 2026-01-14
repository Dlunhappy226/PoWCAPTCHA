# PoWCAPTCHA

PoWCAPTCHA is a CAPTCHA that uses a proof-of-work system to discourage and prevent brute-force attempts and spamming. Instead of using traditional methods, such as images and sounds, PoWCAPTCHA relies on computational challenges that are inexpensive for legitimate users but costly to attackers.

Demo: <https://apps.dlun.tk/captcha/>

## Features

- Proof-of-work implementation
- Challenge generation and verification API endpoint
- One-time use challenge store in Redis
- WebAssembly solver written in Rust
- Custom `<pow-captcha>` HTML element

## How does it work?

1. Client requests a challenge from the server containing the challenge ID, difficulty, and the expiration time.
2. Solver brute-forces a nonce so that `sha256(id + nonce)` has `difficulty` leading zero bits.
3. The challenge response `id.nonce` is submitted to the server to be verified.

## Usage (web widget)

```html
<script src="powcaptcha.js"></script>
<pow-captcha id="captcha" name="captcha"></pow-captcha>
```

## How to run?

### Backend

##### Prerequisites

- Redis
- PHP
- PhpRedis extension

1. Navigate to the `api` folder.
2. Configure `config.php`.
3. Upload `config.php`, the `challenge` folder, and the `verify` folder to the server.
4. Copy and configure `nginx.conf` (required, as the web widget uses a special API path).

```html
<script src="powcaptcha.js"></script>
<pow-captcha api-endpoint="https://api.example.com/powcaptcha" id="captcha" name="captcha"></pow-captcha>
```

### Frontend

#### WebAssembly Solver

##### Prerequisites

- Rust
- wasm-pack

```bash
cd wasm
wasm-pack build --target web
```

#### Web Widget

##### Prerequisites

- Node.js
- WebAssembly solver built

```bash
cd js
npm install
npm run build
```
