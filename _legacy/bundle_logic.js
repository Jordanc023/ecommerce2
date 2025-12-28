/**
 * Logic for the "Bundle Builder" section.
 * Calculates profitability for x2 and x3 packs assuming:
 * - Fixed Costs per order: Shipping, CPA.
 * - Variable Costs per item: Product Cost.
 */
export class BundleBuilder {
    constructor(uiIds) {
        // Inputs (Discounts)
        this.inputDisc2 = document.getElementById(uiIds.inputDisc2);
        this.inputDisc3 = document.getElementById(uiIds.inputDisc3);

        // Outputs (Prices & Profits)
        this.outPrice1 = document.getElementById(uiIds.outPrice1);
        this.outProfit1 = document.getElementById(uiIds.outProfit1);

        this.outPrice2 = document.getElementById(uiIds.outPrice2);
        this.outProfit2 = document.getElementById(uiIds.outProfit2);

        this.outPrice3 = document.getElementById(uiIds.outPrice3);
        this.outProfit3 = document.getElementById(uiIds.outProfit3);

        // State
        this.base = {
            unitPrice: 0,
            productCost: 0,
            shippingCost: 0,
            cpa: 0
        };

        this.initListeners();
    }

    initListeners() {
        if (this.inputDisc2) {
            this.inputDisc2.addEventListener('input', () => this.calculate());
        }
        if (this.inputDisc3) {
            this.inputDisc3.addEventListener('input', () => this.calculate());
        }
    }

    updateBaseValues(params) {
        // params: { unitPrice, productCost, shippingCost, cpa, unitProfit }
        this.base = { ...params };
        this.calculate();
    }

    formatMoney(num) {
        return '$ ' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    calculate() {
        if (!this.base.unitPrice) return;

        // 1. Single Unit (Reference)
        // Profit is calculated in main logic, but let's recalculate/verify to be safe or just display it.
        // Formula: UnitPrice - Product - Shipping - CPA
        const profit1 = this.base.unitProfit; // Passed directly from main logic to avoid discrepancies

        // Render Unit
        if (this.outPrice1) this.outPrice1.innerText = this.formatMoney(this.base.unitPrice);
        if (this.outProfit1) this.outProfit1.innerText = this.formatMoney(profit1);


        // 2. Pack x2
        const disc2 = parseFloat(this.inputDisc2.value) || 0; // percentage ex: 15
        const price2_gross = this.base.unitPrice * 2;
        const price2_net = price2_gross * (1 - (disc2 / 100));

        // Costs: 2x Product, 1x Shipping, 1x CPA
        const cost2 = (this.base.productCost * 2) + this.base.shippingCost + this.base.cpa;
        const profit2 = price2_net - cost2;

        // Render x2
        if (this.outPrice2) this.outPrice2.innerText = this.formatMoney(price2_net);
        if (this.outProfit2) {
            this.outProfit2.innerText = this.formatMoney(profit2);
            // Highlight if better than 2x Single unit profit? Or just green always?
            // User asked: "Muestra en GRANDE y VERDE"
            this.outProfit2.className = profit2 > 0 ? "text-2xl font-bold text-emerald-400" : "text-2xl font-bold text-red-400";
        }


        // 3. Pack x3
        const disc3 = parseFloat(this.inputDisc3.value) || 0;
        const price3_gross = this.base.unitPrice * 3;
        const price3_net = price3_gross * (1 - (disc3 / 100));

        // Costs: 3x Product, 1x Shipping, 1x CPA
        const cost3 = (this.base.productCost * 3) + this.base.shippingCost + this.base.cpa;
        const profit3 = price3_net - cost3;

        // Render x3
        if (this.outPrice3) this.outPrice3.innerText = this.formatMoney(price3_net);
        if (this.outProfit3) {
            this.outProfit3.innerText = this.formatMoney(profit3);
            this.outProfit3.className = profit3 > 0 ? "text-2xl font-bold text-emerald-400" : "text-2xl font-bold text-red-400";
        }
    }
}
