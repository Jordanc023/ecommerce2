import { calculateCODMethrics } from './cod_logic.js';

export function generateRiskMatrix(baseParams) {
    // Definimos los rangos de variación
    const cpaMultipliers = [0.8, 1.0, 1.2, 1.4, 1.6]; // Desde -20% hasta +60% de costo en Ads
    const deliveryRates = [0.60, 0.70, 0.75, 0.80, 0.90]; // Tasa de entrega del 60% al 90%

    let matrix = [];

    // Iteramos por cada Tasa de Entrega (Filas)
    deliveryRates.forEach(rate => {
        let row = {
            deliveryRate: (rate * 100) + '%',
            columns: []
        };

        // Iteramos por cada variación de CPA (Columnas)
        cpaMultipliers.forEach(mult => {
            const simulatedCPA = baseParams.currentCPA * mult;

            // Calculamos escenario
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
