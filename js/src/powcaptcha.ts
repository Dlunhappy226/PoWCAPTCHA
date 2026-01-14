import workerJS from '../dist/worker.js'
import wasm from 'wasm/powcaptcha_bg.wasm'

export class Solver extends EventTarget {
    running = false;
    workers: any = [];
    workerUrl: string;
    wasmUrl: string;
    apiEndpoint: string;

    constructor(apiEndpoint: string) {
        super();
        this.apiEndpoint = apiEndpoint ?? "https://api.dlun.tk/captcha";

        // Create blobs for worker.js and the WebAssembly binary
        this.workerUrl = URL.createObjectURL(new Blob([workerJS], { type: "application/javascript" }));
        this.wasmUrl = URL.createObjectURL(new Blob([wasm], { type: "application/wasm" }));
    }

    async solve() {
        if (this.running) {
            throw new Error("Solver is already running");
        }

        this.running = true;

        // Fetch API for the challenge
        const response = await fetch(`${this.apiEndpoint}/challenge`);
        const { id, difficulty, expires } = await response.json();

        // Set timeout for challenge expiration
        setTimeout(() => {
            this.stop();
            
            const event = new CustomEvent("timeout");
            this.dispatchEvent(event);
        }, expires * 1000);

        // The workers count is determined by hardware concurrency, capped at 4 to prevent overuse of resources
        const workersCount = Math.min(window.navigator.hardwareConcurrency ?? 1, 4);

        for (let i = 0; i < workersCount; i++){
            // Give each worker a unique search space by salting the challenge ID
            const salt = i.toString(16);
            
            const worker = new Worker(this.workerUrl);
            this.workers.push({ worker: worker, percentage: 0 });
            worker.postMessage({ id: (id + salt), difficulty: difficulty, wasmUrl: this.wasmUrl });

            worker.onmessage = (e) => {
                const { status } = e.data;

                if (status === "solved") {
                    this.stop();

                    const event = new CustomEvent("solve", {
                        detail: {
                            token: `${id}.${salt}${e.data.nonce}`
                        }
                    });
                    this.dispatchEvent(event);
                } else if (status === "progress") {
                    this.workers[i].percentage = e.data.percentage;

                    // Combine the percentage from all workers
                    const percentage = this.workers.reduce((a: number, b: any) => a + b.percentage, 0);

                    const event = new CustomEvent("progress", {
                        detail: {
                            percentage: percentage
                        }
                    });
                    this.dispatchEvent(event);
                }
            }
        }
    }

    stop() {
        for (let i = 0; i < this.workers.length; i++) {
            this.workers[i].worker.terminate();
        }
        
        this.running = false;
        this.workers = [];
    }
}
