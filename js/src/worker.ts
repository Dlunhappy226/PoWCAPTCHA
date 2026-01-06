import init, { solve } from "wasm";

onmessage = async (e) => {  
    const { id, difficulty, wasmUrl } = e.data;

    await init({ module_or_path: wasmUrl });

    let nonceBatch = 0;

    while (true) {
        const nonce = solve(id, difficulty, nonceBatch, nonceBatch + 10000);

        if (nonce) {
            postMessage({ status: "solved", nonce: nonce });
            return;
        }
        
        nonceBatch += 10000;
        
        const percentage = (nonceBatch / (2 ** difficulty)) * 100;
        postMessage({ status: "progress", percentage: percentage });
    }
}
