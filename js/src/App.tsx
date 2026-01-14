import { useState, useEffect } from 'preact/hooks'
import { Solver } from './powcaptcha.js';

export function App(props: any) {
    const { onSolve, onProgress, onTimeout, "api-endpoint": apiEndpoint } = props;

    const [solving, setSolving] = useState(false);
    const [solved, setSolved] = useState(false);
    const [percentage, setPercentage] = useState(0);
    const [solver, setSolver] = useState<Solver | null>(null);

    useEffect(() => {
        // Load the solver and the blobs
        const solver = new Solver(apiEndpoint);

        solver.addEventListener("solve", (e) => {
            setSolving(false);
            setSolved(true);
            onSolve(e.detail.token);
        });

        solver.addEventListener("progress", (e) => {
            setPercentage(e.detail.percentage);
            onProgress(e.detail.percentage);
        });

        solver.addEventListener("timeout", (e) => {
            setSolving(false);
            setSolved(false);
            onTimeout();
        });

        setSolver(solver);
    }, [])

    const solveCaptcha = async () => {
        // Stop if the solver is not ready, already solving, or already solved
        if (!solver || solving || solved) {
            return;
        }

        setPercentage(0);
        setSolving(true);

        await solver.solve();
    }

    return (
        <>
            <div onClick={solveCaptcha} class="powcaptcha" data-state={solving ? "solving" : solved ? "solved" : "ready"}>
                <div class="powcaptcha-checkbox">
                    {solving ? (
                        <svg viewBox="0 0 32 32" style={{ "strokeDashoffset": 75 - ((percentage / 100) * 75) }}>
                            <circle class="powcaptcha-progress-ring-bg" cx="16" cy="16" r="12" />
                            <circle class="powcaptcha-progress-ring" cx="16" cy="16" r="12" />
                        </svg>
                    ) : solved ? (
                        <svg viewBox="0 0 32 32">
                            <polyline class="powcaptcha-checkmark" points="6,18 13,24 26,8" fill="none" stroke="#15803d" stroke-width="3" />
                        </svg>
                    ) : (
                        <svg viewBox="0 0 32 32">
                            <rect width="24" height="24" x="4" y="4" rx="2" ry="2" fill="none" stroke="#a3a3a3" stroke-width="2" />
                        </svg>
                    )
                    }
                </div>
                <p>I'm not a robot</p>
                <a href="https://u.dlun.tk/powcaptcha" target="_blank" class="powcaptcha-credits">PoWCAPTCHA</a>
            </div>
        </>
    );
}
