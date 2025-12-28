/**
 * Módulo de Cálculo de Rentabilidad para E-commerce (Modelo Dropshipping Contra Entrega)
 * 
 * Este módulo contiene la lógica financiera para determinar la viabilidad de un producto
 * considerando la tasa de entrega (Delivery Rate), devoluciones y costos operativos.
 */

/**
 * @typedef {Object} CODInputParams
 * @property {number} sellingPrice - Precio de Venta al público (COP/USD)
 * @property {number} productCost - Costo del producto con el proveedor
 * @property {number} shippingCost - Costo de envío (flete único)
 * @property {number} platformFee - Comisión de la plataforma (ej. Dropi), valor monetario o % calculado antes
 * @property {number} deliveryRate - Tasa de entrega esperada (0.0 a 1.0, ej: 0.80 para 80%)
 * @property {number} [currentCPA] - (Opcional) Costo por Compra actual en Facebook/TikTok Ads
 */

/**
 * @typedef {Object} CODMetricsOutput
 * @property {number} breakEvenROAS - ROAS mínimo para no perder dinero (Retorno sobre Inversión Publicitaria)
 * @property {number} breakEvenCPA - Costo por Compra máximo permitido (Punto de equilibrio)
 * @property {number} netProfitPerOrder - Ganancia neta promedio ponderada (si se provee currentCPA)
 * @property {boolean} isProfitable - Indica si el producto es rentable con el CPA actual
 * @property {Object} details - Detalles intermedios para auditoría
 */

/**
 * Calcula las métricas de rentabilidad y Break-Even para un producto COD.
 * 
 * Lógica de Negocio:
 * - Pedido Entregado: Se cobra el precio, se pagan costos (producto, envío, fee).
 * - Pedido Devuelto: No se cobra nada, se paga el envío (pérdida). El producto vuelve a stock.
 * 
 * @param {CODInputParams} params - Parámetros de entrada
 * @returns {CODMetricsOutput} Resultados del cálculo financiero
 */
export function calculateCODMethrics(params) {
    const {
        sellingPrice,
        productCost,
        shippingCost,
        platformFee,
        deliveryRate,
        currentCPA = 0,
        taxRate = 0 // Nuevo parámetro (ej: 0.19 para 19%)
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
        netProfitPerOrder: parseFloat(netProfitPostTax.toFixed(2)), // Ahora devuelve el valor real post-impuestos
        taxesPerOrder: parseFloat(taxes.toFixed(2)), // Dato útil para ver cuánto se va al estado
        isProfitable,
        details: {
            marginDelivered: parseFloat(marginDelivered.toFixed(2)),
            marginReturned: parseFloat(marginReturned.toFixed(2)),
            weightedAverageMargin: parseFloat(weightedAverageMargin.toFixed(2))
        }
    };
}

// Ejemplo de uso (simulado):
/*
const result = calculateCODMethrics({
    sellingPrice: 80000,
    productCost: 25000,
    shippingCost: 18000,
    platformFee: 2000,
    deliveryRate: 0.80, // 80%
    currentCPA: 15000
});
console.log(result);
*/
