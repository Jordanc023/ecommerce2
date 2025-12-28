/**
 * Módulo de Proyección de Flujo de Caja (Cash Flow) para E-commerce COD
 * Simula el movimiento de dinero diario considerando el desfase (Gap) de pagos de las transportadoras.
 */

/**
 * @typedef {Object} CashFlowParams
 * @property {number} dailyAdSpend - Presupuesto diario de marketing ($)
 * @property {number} cpa - Costo por Compra ($)
 * @property {number} sellingPrice - Precio de Venta ($)
 * @property {number} totalUnitCost - Costos descontados por plataforma (Producto + Envío + Fee + Pérdidas)
 * @property {number} paymentDelayDays - Días que tarda la plataforma en liberar el dinero (ej: 10, 15)
 */

/**
 * @typedef {Object} CashFlowOutput
 * @property {Array<{day: number, balance: number, inflow: number, outflow: number}>} chartData - Puntos para graficar
 * @property {number} maxCapitalRequired - Capital máximo necesario (Valle de la muerte)
 * @property {number | null} breakEvenDay - Día en que se recupera la inversión inicial
 * @property {number} dailyNetProfit - Ganancia neta diaria estabilizada
 */

/**
 * Simula el flujo de caja a 60 días.
 * 
 * Lógica:
 * 1. ADS se pagan DIARIO (Outflow).
 * 2. Ventas generan una "Cuenta por Cobrar" (Receivable) = Venta - Costos de Plataforma.
 * 3. Esta cuenta se cobra X días después (Inflow).
 * 
 * @param {CashFlowParams} params
 * @returns {CashFlowOutput}
 */
export function calculateCashFlow(params) {
    const {
        dailyAdSpend,
        cpa,
        sellingPrice,
        totalUnitCost,
        paymentDelayDays
    } = params;

    const SIMULATION_DAYS = 60;
    const chartData = [];

    // Variables de estado
    let currentBalance = 0;
    let minBalance = 0;
    let breakEvenDay = null;

    // Queue para simular los pagos diferidos. 
    // Representa el dinero "en camino" que entrará en el futuro.
    // Usamos un Map o Array donde index = día de cobro.
    const receivablesQueue = new Map(); // Key: Day to verify, Value: Amount

    // Cálculos constantes por día (asumiendo métricas estables)
    const dailyOrders = dailyAdSpend / cpa; // Cantidad decimal de pedidos (promedio)
    const profitPerOrderForPlatform = sellingPrice - totalUnitCost; // Lo que la plataforma nos debe dar limpio per order
    const dailyReceivable = dailyOrders * profitPerOrderForPlatform; // Lo que se agenda para entrar a futuro

    for (let day = 1; day <= SIMULATION_DAYS; day++) {
        // 1. Outflow (Salida): Pago de Ads
        const dailyOutflow = dailyAdSpend;

        // 2. Inflow (Entrada): Revisar si hay pagos agendados para HOY
        // Si hoy es día 20, y delay es 15, recibimos lo vendido el día 5.
        // En este modelo simplificado constante, si day > delay, entra dinero.
        let dailyInflow = 0;

        if (day > paymentDelayDays) {
            dailyInflow = dailyReceivable;
        }

        // 3. Registrar Receivable para el futuro (Día actual + Delay)
        // (No necesitamos guardarlo en Map complejo pq es constante, pero conceptualmente eso pasa)

        // 4. Actualizar Balance
        currentBalance = currentBalance - dailyOutflow + dailyInflow;

        // 5. Track Metrics
        if (currentBalance < minBalance) {
            minBalance = currentBalance;
        }

        if (breakEvenDay === null && currentBalance > 0) {
            breakEvenDay = day;
        }

        chartData.push({
            day,
            balance: parseFloat(currentBalance.toFixed(2)),
            inflow: parseFloat(dailyInflow.toFixed(2)),
            outflow: parseFloat(dailyOutflow.toFixed(2))
        });
    }

    // Ganancia diaria neta una vez estabilizado (Inflow - Outflow)
    // Es lo que entra del courier menos lo que pagas a Facebook hoy
    const dailyNetProfit = dailyReceivable - dailyAdSpend;

    // CÁLCULO DE RUNWAY (Días de vida sin ventas)
    const capitalAvailable = params.initialCapital || 0;
    const daysToSurvive = dailyAdSpend > 0 ? (capitalAvailable / dailyAdSpend).toFixed(0) : "∞";

    return {
        chartData,
        maxCapitalRequired: Math.abs(minBalance), // Convertir a positivo para "Capital Necesario"
        breakEvenDay,
        dailyNetProfit: parseFloat(dailyNetProfit.toFixed(2)),
        runwayDays: daysToSurvive
    };
}
