export interface CashFlowParams {
    dailyAdSpend: number;
    cpa: number;
    sellingPrice: number;
    totalUnitCost: number;
    paymentDelayDays: number;
    initialCapital?: number;
}

export interface CashFlowOutput {
    chartData: Array<{ day: number, balance: number, inflow: number, outflow: number }>;
    maxCapitalRequired: number;
    breakEvenDay: number | null;
    dailyNetProfit: number;
    runwayDays: string;
}

export function calculateCashFlow(params: CashFlowParams): CashFlowOutput {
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
    let breakEvenDay: number | null = null;

    // Cálculos constantes por día (asumiendo métricas estables)
    const dailyOrders = cpa > 0 ? dailyAdSpend / cpa : 0;
    const profitPerOrderForPlatform = sellingPrice - totalUnitCost;
    const dailyReceivable = dailyOrders * profitPerOrderForPlatform;

    for (let day = 1; day <= SIMULATION_DAYS; day++) {
        // 1. Outflow (Salida): Pago de Ads
        const dailyOutflow = dailyAdSpend;

        // 2. Inflow (Entrada)
        let dailyInflow = 0;
        if (day > paymentDelayDays) {
            dailyInflow = dailyReceivable;
        }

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

    // Ganancia diaria neta
    const dailyNetProfit = dailyReceivable - dailyAdSpend;

    // CÁLCULO DE RUNWAY
    const capitalAvailable = params.initialCapital || 0;
    const daysToSurvive = dailyAdSpend > 0 ? (capitalAvailable / dailyAdSpend).toFixed(0) : "∞";

    return {
        chartData,
        maxCapitalRequired: Math.abs(minBalance),
        breakEvenDay,
        dailyNetProfit: parseFloat(dailyNetProfit.toFixed(2)),
        runwayDays: daysToSurvive
    };
}
