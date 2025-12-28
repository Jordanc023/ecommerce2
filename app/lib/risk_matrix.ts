import { calculateCODMethrics, CODInputParams } from './cod_logic';

export interface RiskScenario {
    cpaSimulated: number;
    profit: number;
    isProfitable: boolean;
}

export interface RiskRow {
    deliveryRate: string;
    columns: RiskScenario[];
}

export function generateRiskMatrix(baseParams: CODInputParams): RiskRow[] {
    const cpaMultipliers = [0.8, 1.0, 1.2, 1.4, 1.6];
    const deliveryRates = [0.60, 0.70, 0.75, 0.80, 0.90];

    let matrix: RiskRow[] = [];

    deliveryRates.forEach(rate => {
        let row: RiskRow = {
            deliveryRate: (rate * 100) + '%',
            columns: []
        };

        cpaMultipliers.forEach(mult => {
            const simulatedCPA = (baseParams.currentCPA || 0) * mult;

            const result = calculateCODMethrics({
                ...baseParams,
                deliveryRate: rate,
                currentCPA: simulatedCPA
            });

            row.columns.push({
                cpaSimulated: simulatedCPA,
                profit: result.netProfitPerOrder,
                isProfitable: result.isProfitable
            });
        });

        matrix.push(row);
    });

    return matrix;
}
