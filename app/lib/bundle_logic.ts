export interface BundleInput {
    unitPrice: number;
    productCost: number;
    shippingCost: number;
    cpa: number;
    discount2: number; // Percentage
    discount3: number; // Percentage
}

export interface BundleResult {
    price: number;
    profit: number;
    isProfitable: boolean;
}

export interface BundlesOutput {
    bundle1: { price: number, profit: number };
    bundle2: BundleResult;
    bundle3: BundleResult;
}

export function calculateBundles(params: BundleInput): BundlesOutput {
    const { unitPrice, productCost, shippingCost, cpa, discount2, discount3 } = params;

    // Bundle 1 (Reference)
    const profit1 = unitPrice - productCost - shippingCost - cpa;

    // Bundle 2
    const price2_gross = unitPrice * 2;
    const price2_net = price2_gross * (1 - (discount2 / 100));
    const cost2 = (productCost * 2) + shippingCost + cpa;
    const profit2 = price2_net - cost2;

    // Bundle 3
    const price3_gross = unitPrice * 3;
    const price3_net = price3_gross * (1 - (discount3 / 100));
    const cost3 = (productCost * 3) + shippingCost + cpa;
    const profit3 = price3_net - cost3;

    return {
        bundle1: {
            price: unitPrice,
            profit: profit1
        },
        bundle2: {
            price: price2_net,
            profit: profit2,
            isProfitable: profit2 > profit1 * 2 // Maybe logic? Or just > 0
        },
        bundle3: {
            price: price3_net,
            profit: profit3,
            isProfitable: profit3 > 0
        }
    };
}
