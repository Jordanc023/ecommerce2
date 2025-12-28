/**
 * Módulo de Lógica para el Simulador de Estrés
 * Implementa la variación porcentual de costos y precio.
 */

export class StressSimulator {
    constructor(uiIds) {
        // UI References
        this.sliders = {
            cpa: document.getElementById(uiIds.sliderCpa),
            delivery: document.getElementById(uiIds.sliderDelivery),
            price: document.getElementById(uiIds.sliderPrice)
        };

        this.displays = {
            cpa: document.getElementById(uiIds.displayCpa),
            delivery: document.getElementById(uiIds.displayDelivery),
            price: document.getElementById(uiIds.displayPrice)
        };

        this.resultCard = document.getElementById(uiIds.resultCard);
        this.resultText = document.getElementById(uiIds.resultText);
        this.resultValue = document.getElementById(uiIds.resultValue);

        // Base Values (from Main Calculator)
        this.base = {
            sellingPrice: 0,
            productCost: 0,
            shippingCost: 0,
            cpa: 0, // CPA Real
            deliveryRate: 0 // Not strictly needed as we override it with slider
        };

        this.initListeners();
        // Initial Calc
        this.updateDisplays();
        this.calculate();
    }

    initListeners() {
        // Bind slider events
        Object.values(this.sliders).forEach(slider => {
            if (slider) {
                slider.addEventListener('input', () => {
                    this.updateDisplays();
                    this.calculate();
                });
            }
        });
    }

    /**
     * Updates the display elements with the current slider values.
     */
    updateDisplays() {
        const valAds = parseFloat(this.sliders.cpa.value);
        const valDelivery = parseFloat(this.sliders.delivery.value);
        const valPrice = parseFloat(this.sliders.price.value);

        this.displays.cpa.innerText = (valAds > 0 ? '+' : '') + valAds + '%';
        this.displays.delivery.innerText = valDelivery + '%';
        this.displays.price.innerText = (valPrice > 0 ? '+' : '') + valPrice + '%';
    }

    /**
     * Updates the base values from the main calculator so the simulation 
     * starts from the "real" current scenario.
     */
    updateBaseValues(params) {
        // params comes from cod_logic usage: 
        // { sellingPrice, productCost, shippingCost, deliveryRate, currentCPA }
        this.base = {
            sellingPrice: params.sellingPrice,
            productCost: params.productCost,
            shippingCost: params.shippingCost,
            cpa: params.currentCPA
        };

        // When base updates, we re-calc simulation
        this.calculate();
    }

    calculate() {
        if (!this.base.sellingPrice) return; // Not ready

        // 1. Get Slider Values (Percentages / Ranges)
        const valAds = parseFloat(this.sliders.cpa.value); // -50 to 50
        const valDelivery = parseFloat(this.sliders.delivery.value); // 50 to 95
        const valPrice = parseFloat(this.sliders.price.value); // -50 to 50

        // 2. Update Displays (Visual Feedback)
        this.displays.cpa.innerText = (valAds > 0 ? '+' : '') + valAds + '%';
        this.displays.delivery.innerText = valDelivery + '%';
        this.displays.price.innerText = (valPrice > 0 ? '+' : '') + valPrice + '%';

        // 3. User Business Logic
        // Nuevo_CPA = CPA_Original * (1 + (Valor_Slider_Ads / 100))
        const newCPA = this.base.cpa * (1 + (valAds / 100));

        // Nueva_Tasa_Entrega = Valor_Slider_Entrega / 100
        const newDeliveryRate = valDelivery / 100;

        // Nuevo_Precio_Venta = Precio_Sugerido_Actual * (1 + (Valor_Slider_Precio / 100))
        const newSellingPrice = this.base.sellingPrice * (1 + (valPrice / 100));

        // Margen_Entregado = Nuevo_Precio_Venta - Costo_Producto - Costo_Envio
        const marginDelivered = newSellingPrice - this.base.productCost - this.base.shippingCost;

        // Perdida_Devolucion = Costo_Envio (Solo se pierde el envío)
        const lossReturned = this.base.shippingCost;

        // Profit_Promedio logic:
        // (Ganancia si entrega * Tasa) - (Pérdida si devuelve * (1-Tasa)) - CPA
        // Note: CPA is paid on ALL orders (delivered or returned), so it's subtracted at the end globally per order.
        const marginWeighted = (marginDelivered * newDeliveryRate) - (lossReturned * (1 - newDeliveryRate));
        const simulatedNetProfit = marginWeighted - newCPA;

        // 4. Render Result
        this.renderResult(simulatedNetProfit);
    }

    renderResult(profit) {
        // Formatea el número como moneda ($ 0.00).
        const formatted = '$ ' + profit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        this.resultValue.innerText = formatted;

        // Si el resultado es > 0, pon el texto en color verde (clase text-emerald-400).
        // Si es < 0, pon el texto en rojo (clase text-red-400).
        // Remove old classes first
        this.resultValue.classList.remove('text-emerald-400', 'text-red-400', 'text-slate-200');

        if (profit > 0) {
            this.resultValue.classList.add('text-emerald-400');
            this.resultCard.className = "stress-card bg-emerald-950/30 border border-emerald-500/20 rounded-xl p-3 text-center transition-all duration-300";
            this.resultText.innerText = "PROFITABLE";
            this.resultText.className = "text-[9px] uppercase font-bold tracking-[0.1em] text-emerald-400 block mb-1";
        } else {
            this.resultValue.classList.add('text-red-400');
            this.resultCard.className = "stress-card bg-red-950/30 border border-red-500/20 rounded-xl p-3 text-center transition-all duration-300";
            this.resultText.innerText = "LOSS";
            this.resultText.className = "text-[9px] uppercase font-bold tracking-[0.1em] text-red-400 block mb-1";
        }
    }
}
