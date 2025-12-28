export interface AIMetrics {
    suggestedPrice: string;
    productCost: string;
    shippingCost: string;
    netProfit: string;
    breakEvenROAS: string;
    profitMargin: string;
}

export async function getAIAdvice(metrics: AIMetrics): Promise<string> {
    const apiKey = ""; // In prod, use env var
    const apiUrl = "";

    const promptSystem = "Eres un experto en dropshipping. Responde en español, corto y directo (máx 2 frases). Usa emojis.";
    const promptUser = `
            CONTEXTO DEL NEGOCIO:
            - Precio Venta: ${metrics.suggestedPrice}
            - Costo Producto: ${metrics.productCost}
            - Costo Envío: ${metrics.shippingCost}
            - Ganancia Neta: ${metrics.netProfit}
            - ROAS Mínimo: ${metrics.breakEvenROAS}
            - Margen: ${metrics.profitMargin}
            
            Dame una recomendación cruda para mejorar la rentabilidad.
        `.trim();

    try {
        const payload = {
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "system", content: promptSystem },
                { role: "user", content: promptUser }
            ],
            temperature: 0.5,
            max_tokens: 250
        };

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(`Error API (${response.status}): ${JSON.stringify(errData)}`);
        }

        const json = await response.json();
        return json.choices?.[0]?.message?.content || "No hubo respuesta clara.";

    } catch (error: any) {
        console.error("AI Error:", error);
        return `❌ Error: ${error.message}`;
    }
}
