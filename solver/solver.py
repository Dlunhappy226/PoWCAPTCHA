# Usage: python solver.py DIFFICULTY ID
from hashlib import sha256
import sys


def check_solution(hash, difficulty):
    """
    Return True if the hash has `difficulty` leading zero bits
    """
    full_bytes = difficulty // 8
    remaining_bits = difficulty % 8

    # Check if the full bytes meet the difficulty
    for x in range(full_bytes):
        if hash[x] != 0:
            return False

    # Check if the remaining bits meet the difficulty
    if remaining_bits > 0:
        mask = 0xFF << (8 - remaining_bits)
        return (hash[full_bytes] & mask) == 0
    
    return True

def solve(id, difficulty, start=0, end=10000):
    """
    Brute-force nonce from `start` to `end` or until it satisfies the difficulty
    """
    for x in range(start, end):
        nonce = format(x, "x")
        hash = sha256(id + nonce.encode()).digest()
        
        if check_solution(hash, difficulty):
            return nonce
        
    return ""

id = sys.argv[2].encode()
difficulty = int(sys.argv[1])

nonce_batch = 0

while True:
    nonce = solve(id, difficulty, nonce_batch, nonce_batch + 10000)

    if nonce:
        print(nonce)
        break

    nonce_batch += 10000

    # Estimate progress based on the expected search space of 2^difficulty
    progress = (nonce_batch / (2 ** difficulty)) * 100
    print(f"{progress}%")
