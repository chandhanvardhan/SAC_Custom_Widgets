(function() {
    let template = document.createElement("template");
    template.innerHTML = `
        <style>
            :host { display: block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
            .main-container { border: 1px solid #d1d1d1; border-radius: 12px; background: #ffffff; display: flex; flex-direction: column; height: 500px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .header { padding: 15px; background: #0078d4; color: white; border-radius: 12px 12px 0 0; display: flex; justify-content: space-between; align-items: center; }
            .model-select { padding: 5px; border-radius: 4px; border: none; font-size: 12px; }
            .chat-area { flex: 1; overflow-y: auto; padding: 20px; background: #fdfdfd; }
            .reasoning-box { font-style: italic; color: #757575; border-left: 3px solid #0078d4; padding-left: 10px; margin-bottom: 10px; font-size: 13px; }
            .response-text { margin-bottom: 15px; line-height: 1.5; font-size: 14px; color: #333; }
            .input-group { display: flex; padding: 15px; border-top: 1px solid #eee; gap: 10px; }
            input { flex: 1; padding: 10px; border: 1px solid #ccc; border-radius: 6px; outline: none; }
            button { padding: 10px 20px; background: #0078d4; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; }
            button:disabled { background: #ccc; }
        </style>
        <div class="main-container">
            <div class="header">
                <span id="title">AI Insights</span>
                <select id="modelSelector" class="model-select">
                    <option value="openai/gpt-4o">GPT-4o (Best)</option>
                    <option value="openai/gpt-4o-mini">GPT-4o Mini (Fast)</option>
                    <option value="openai/gpt-oss-120b">GPT-OSS (Reasoning)</option>
                    <option value="anthropic/claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                </select>
            </div>
            <div class="chat-area" id="chatArea"></div>
            <div class="input-group">
                <input type="text" id="userInput" placeholder="Ask for insights...">
                <button id="sendBtn">Analyze</button>
            </div>
        </div>
    `;

    class PuterAdvancedWidget extends HTMLElement {
        constructor() {
            super();
            this._shadowRoot = this.attachShadow({mode: "open"});
            this._shadowRoot.appendChild(template.content.cloneNode(true));
            this._loadPuter();
        }

        _loadPuter() {
            if (!window.puter) {
                const script = document.createElement("script");
                script.src = "https://js.puter.com/v2/";
                document.head.appendChild(script);
            }
        }

        connectedCallback() {
            this._shadowRoot.getElementById("sendBtn").onclick = () => this.runAnalysis();
        }

        async runAnalysis() {
            const input = this._shadowRoot.getElementById("userInput");
            const chatArea = this._shadowRoot.getElementById("chatArea");
            const model = this._shadowRoot.getElementById("modelSelector").value;
            const prompt = input.value;

            if (!prompt) return;

            // Setup UI for new message
            chatArea.innerHTML += `<div><strong>Query:</strong> ${prompt}</div>`;
            const reasoningDiv = document.createElement("div");
            reasoningDiv.className = "reasoning-box";
            const textDiv = document.createElement("div");
            textDiv.className = "response-text";
            chatArea.appendChild(reasoningDiv);
            chatArea.appendChild(textDiv);
            
            input.value = "";
            this._shadowRoot.getElementById("sendBtn").disabled = true;

            try {
                const resp = await puter.ai.chat(prompt, { model: model, stream: true });

                for await (const part of resp) {
                    if (part?.reasoning) {
                        reasoningDiv.innerText += part.reasoning;
                    } else if (part?.text) {
                        textDiv.innerText += part.text;
                    }
                    chatArea.scrollTop = chatArea.scrollHeight;
                }
            } catch (err) {
                textDiv.innerHTML = `<span style="color:red">Error: ${err.message}</span>`;
            } finally {
                this._shadowRoot.getElementById("sendBtn").disabled = false;
            }
        }
    }

    customElements.define("com-puter-ai-advanced", PuterAdvancedWidget);
})();