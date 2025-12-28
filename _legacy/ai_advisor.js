/**
 * AI Advisor Module (Groq Integration)
 * Uses Llama 3 via Groq API to analyze e-commerce metrics.
 * Updated with Bulletproof Error Handling and Defensive DOM selection.
 */
export class AIAdvisor {
    constructor(uiIds, dataProvider) {
        this.btn = document.getElementById(uiIds.btnAnalyze);
        this.resultContainer = document.getElementById(uiIds.resultContainer);
        this.resultText = document.getElementById(uiIds.resultText);

        // Note: we ignore dataProvider now to use our own safe fetcher
        this.getData = dataProvider;

        // API Configuration
        this.apiKey = "";
        this.apiUrl = "";

        this.initListener();
    }

    initListener() {
        if (this.btn) {
            this.btn.addEventListener('click', () => this.runAnalysis());
        }
    }

    /**
     * Helper: Safely gets value or innerText from DOM
     */
    getSafeValue(id, defaultValue = "0") {
        const el = document.getElementById(id);
        if (!el) return defaultValue;

        // Priority: value > innerText
        let val = el.value;
        if (val === undefined || val === "") {
            val = el.innerText;
        }

        // Clean cleanup
        if (val) {
            return val.toString().trim();
        }
        return defaultValue;
    }

    async runAnalysis() {
        // 1. Defensive Data Collection
        const suggestedPrice = this.getSafeValue('resSuggestedPrice', "$0");
        const productCost = this.getSafeValue('productCost', "0");
        const shippingCost = this.getSafeValue('shippingCost', "0");
        const netProfit = this.getSafeValue('resNetProfit', "$0");
        const breakEvenROAS = this.getSafeValue('resBreakEvenROAS', "0");
        const profitMargin = this.getSafeValue('profitMargin', "0.25");

        // Format Margin Percentage if needed
        let marginText = profitMargin;
        if (!marginText.includes('%')) {
            // Check if it's decimal .25 or 25
            if (parseFloat(marginText) < 1) {
                marginText = (parseFloat(marginText) * 100).toFixed(0) + '%';
            } else {
                marginText += '%';
            }
        }

        // 2. Prepare UI
        const originalText = this.btn.innerHTML;
        this.btn.disabled = true;
        this.btn.innerHTML = `
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            ✨ La IA está pensando...
        `;

        if (this.resultContainer) {
            this.resultContainer.classList.add('hidden');
        }

        // 3. Construct Prompt with Validation
        const promptSystem = "Eres un experto en dropshipping. Responde en español, corto y directo (máx 2 frases). Usa emojis.";
        const promptUser = `
            CONTEXTO DEL NEGOCIO:
            - Precio Venta: ${suggestedPrice}
            - Costo Producto: $${productCost}
            - Costo Envío: $${shippingCost}
            - Ganancia Neta: ${netProfit}
            - ROAS Mínimo: ${breakEvenROAS}
            - Margen: ${marginText}
            
            Dame una recomendación cruda para mejorar la rentabilidad.
        `.trim();

        // VALIDATION LOG
        console.log("--- DEBUG IA ---");
        console.log("Datos recolectados:", { suggestedPrice, productCost, shippingCost, netProfit });
        console.log("Prompt Usuario:", promptUser);

        if (!promptUser || promptUser.length < 10) {
            alert("Error: No hay datos suficientes para consultar a la IA.");
            this.btn.disabled = false;
            this.btn.innerHTML = originalText;
            return;
        }

        try {
            // 4. Bulletproof Fetch
            const payload = {
                model: "llama-3.3-70b-versatile",
                messages: [
                    { role: "system", content: promptSystem },
                    { role: "user", content: promptUser }
                ],
                temperature: 0.5,
                max_tokens: 250
            };

            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errData = await response.json();
                console.error("Groq API Error Detail:", errData);
                throw new Error(`Error API (${response.status}): ${JSON.stringify(errData)}`);
            }

            const json = await response.json();
            const advice = json.choices?.[0]?.message?.content || "No hubo respuesta clara.";

            // 5. Render
            this.renderResult(advice, "success");

        } catch (error) {
            console.error("CRITICAL AI ERROR:", error);
            this.renderResult(`❌ Error de Conexión: ${error.message}`, "danger");
        } finally {
            this.btn.disabled = false;
            this.btn.innerHTML = originalText;
        }
    }

    renderResult(adviceHTML, type) {
        if (!this.resultContainer || !this.resultText) return;

        const colors = {
            danger: 'border-red-500/30 bg-red-900/20 text-red-200',
            success: 'border-cyan-500/30 bg-cyan-900/20 text-cyan-200'
        };
        const activeColor = colors[type] || colors.success;

        this.resultContainer.className = `p-4 rounded-xl border mt-4 text-sm font-light leading-relaxed animate-fade-in-up transition-all ${activeColor}`;
        this.resultText.innerHTML = adviceHTML;
        this.resultContainer.classList.remove('hidden');
    }
}
