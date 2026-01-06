import { render } from 'preact'
import styles from './index.css'
import { App } from './App.tsx'

class PoWCAPTCHA extends HTMLElement {
    static formAssociated = true;

    internals_: ElementInternals;

    constructor() {
        super();
        this.internals_ = this.attachInternals();
        this.handleSolve = this.handleSolve.bind(this);
        this.handleProgress = this.handleProgress.bind(this);
        this.handleTimeout = this.handleTimeout.bind(this);
    }

    connectedCallback() {
        const shadow = this.attachShadow({ mode: "open" });

        const div = document.createElement("div");
        render(
            <App
                onSolve={this.handleSolve}
                onProgress={this.handleProgress} 
                onTimeout={this.handleTimeout}
                api-endpoint={this.getAttribute("api-endpoint")} 
            />,
            div
        );

        const style = document.createElement("style");
        style.textContent = styles;

        shadow.appendChild(style);
        shadow.appendChild(div);
    }

    handleSolve(token: string) {
        this.internals_.setFormValue(token);

        const event = new CustomEvent("solve", {
            detail: {
                token: token
            }
        });
        this.dispatchEvent(event);
    }

    handleProgress(percentage: number) {
        const event = new CustomEvent("progress", {
            detail: {
                percentage: percentage
            }
        });
        this.dispatchEvent(event);
    }

    handleTimeout() {
        this.internals_.setFormValue(null);
        
        const event = new CustomEvent("timeout");
        this.dispatchEvent(event);
    }
}

customElements.define("pow-captcha", PoWCAPTCHA);
