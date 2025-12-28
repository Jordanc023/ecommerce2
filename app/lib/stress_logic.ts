import { CODInputParams } from './cod_logic';

export interface StressModifiers {
    cpaModifier: number; // -50 to 50
    deliveryModifier: number; // 50 to 95 (absolute value, not modifier of base?)
    // In legacy code: deliveryModifier IS the new delivery rate (valDelivery / 100)
    // Wait, let's check legacy code: "newDeliveryRate = valDelivery / 100".
    // So deliveryModifier passed here should be the Slider Value (50-95).
    priceModifier: number; // -50 to 50
}

export interface StressResult {
    simulatedNetProfit: number;
    isProfitable: boolean;
    texts: {
        cpa: string;
        delivery: string;
        price: string;
    }
}

export function calculateStress(base: CODInputParams, modifiers: StressModifiers): StressResult {
    const { cpaModifier, deliveryModifier, priceModifier } = modifiers;

    // 1. Calculate New Values
    const baseCPA = base.currentCPA || 0;
    const newCPA = baseCPA * (1 + (cpaModifier / 100));

    const newDeliveryRate = deliveryModifier / 100;

    const basePrice = base.sellingPrice;
    const newSellingPrice = basePrice * (1 + (priceModifier / 100));

    // 2. Logic
    const marginDelivered = newSellingPrice - base.productCost - base.shippingCost;
    const lossReturned = base.shippingCost;

    const marginWeighted = (marginDelivered * newDeliveryRate) + (-lossReturned * (1 - newDeliveryRate));
    const simulatedNetProfit = marginWeighted - newCPA;

    return {
        simulatedNetProfit,
        isProfitable: simulatedNetProfit > 0,
        texts: {
            cpa: (cpaModifier > 0 ? '+' : '') + cpaModifier + '%',
            delivery: deliveryModifier + '%',
            price: (priceModifier > 0 ? '+' : '') + priceModifier + '%'
        }
    };
}
