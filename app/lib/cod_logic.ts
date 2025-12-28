export interface CODInputParams {
    sellingPrice: number;
    productCost: number;
    shippingCost: number;
    platformFee: number;
    deliveryRate: number;
    currentCPA?: number;
    taxRate?: number;
}

export interface CODMetricsOutput {
    breakEvenROAS: number;
    breakEvenCPA: number;
    netProfitPerOrder: number;
    taxesPerOrder: number;
    isProfitable: boolean;
    details: {
        marginDelivered: number;
        marginReturned: number;
        weightedAverageMargin: number;
    };
}

export function calculateCODMethrics(params: CODInputParams): CODMetricsOutput {
    const {
        sellingPrice,
        productCost,
        shippingCost,
        platformFee,
        deliveryRate,
        currentCPA = 0,
        taxRate = 0
    } = params;

    // 1. Márgenes Base
    const marginDelivered = sellingPrice - productCost - shippingCost - platformFee;
    const marginReturned = -shippingCost;

    // 2. Margen Ponderado (Weighted Average)
    const weightedAverageMargin = (marginDelivered * deliveryRate) + (marginReturned * (1 - deliveryRate));

    // 3. Break-Even
    const breakEvenCPA = weightedAverageMargin;
    const breakEvenROAS = breakEvenCPA > 0 ? (sellingPrice / breakEvenCPA) : Infinity;

    // 4. Rentabilidad Neta ANTES de Impuestos
    const netProfitPreTax = weightedAverageMargin - currentCPA;

    // 5. Cálculo de Impuestos (Solo si hay ganancia)
    const taxes = netProfitPreTax > 0 ? netProfitPreTax * taxRate : 0;

    // 6. Rentabilidad Neta DESPUÉS de Impuestos
    const netProfitPostTax = netProfitPreTax - taxes;

    const isProfitable = netProfitPostTax > 0;

    return {
        breakEvenROAS: parseFloat(breakEvenROAS.toFixed(2)),
        breakEvenCPA: parseFloat(breakEvenCPA.toFixed(2)),
        netProfitPerOrder: parseFloat(netProfitPostTax.toFixed(2)),
        taxesPerOrder: parseFloat(taxes.toFixed(2)),
        isProfitable,
        details: {
            marginDelivered: parseFloat(marginDelivered.toFixed(2)),
            marginReturned: parseFloat(marginReturned.toFixed(2)),
            weightedAverageMargin: parseFloat(weightedAverageMargin.toFixed(2))
        }
    };
}
