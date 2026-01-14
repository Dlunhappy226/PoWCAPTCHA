import init, { solve } from "wasm";

onmessage = async (e) => {  
    const { id, difficulty, wasmUrl } = e.data;

    // Initiate wasm-bindgen
    await init({ module_or_path: wasmUrl });

    // Brute-force a batch of 10000 nonces repeatedly until the solution is found
    let nonceBatch = 0;

    while (true) {
        const nonce = solve(id, difficulty, nonceBatch, nonceBatch + 10000);

        if (nonce) {
            postMessage({ status: "solved", nonce: nonce });
            return;
        }
        
        nonceBatch += 10000;
        
        // Estimate progress based on the expected search space of 2^difficulty
        const percentage = (nonceBatch / (2 ** difficulty)) * 100;
        postMessage({ status: "progress", percentage: percentage });
    }
}
