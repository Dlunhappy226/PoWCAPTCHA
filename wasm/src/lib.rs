use wasm_bindgen::prelude::*;
use sha2::{Sha256, Digest};

// Return true if the hash has `difficulty` leading zero bits
fn check_solution(hash: &[u8], difficulty: u32) -> bool {
    let full_bytes = (difficulty / 8) as usize;
    let remaining_bits = (difficulty % 8) as u8;

    // Check if the full bytes meet the difficulty
    for i in 0..full_bytes {
        if hash[i] != 0 {
            return false;
        }
    }

    // Check if the remaining bits meet the difficulty
    if remaining_bits > 0 {
        let mask: u8 = 0xFF << (8 - remaining_bits);
        return (hash[full_bytes] & mask) == 0;
    }

    true
}

// Brute-force nonce from `start` to `end` or until it satisfies the difficulty
#[wasm_bindgen]
pub fn solve(id: String, difficulty: u32, start: u32, end: u32) -> String {
    for i in start..end {
        let nonce = format!("{:x}", i);

        let mut hasher = Sha256::new();
        hasher.update(&id);
        hasher.update(&nonce);
        let result = hasher.finalize();

        if check_solution(&result, difficulty) {
            return nonce;
        }
    }

    String::new()
}
