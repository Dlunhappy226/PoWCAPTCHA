use wasm_bindgen::prelude::*;
use sha2::{Sha256, Digest};

fn check_solution(hash: &[u8], difficulty: u32) -> bool {
    let full_bytes = (difficulty / 8) as usize;
    let remaining_bits = (difficulty % 8) as u8;

    for i in 0..full_bytes {
        if hash[i] != 0 {
            return false;
        }
    }

    if remaining_bits > 0 {
        let mask: u8 = 0xFF << (8 - remaining_bits);
        return (hash[full_bytes] & mask) == 0;
    }

    true
}

#[wasm_bindgen]
pub fn solve(id: String, difficulty: u32, start: u32, end: u32) -> String {
    for i in start..(end + 1) {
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
