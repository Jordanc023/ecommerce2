import { calculateCODMethrics } from './cod_logic.js';
import { calculateCashFlow } from './cashflow_logic.js';
import { StressSimulator } from './stress_logic.js';
import { PersistenceManager } from './storage.js';
import { BundleBuilder } from './bundle_logic.js';
import { AIAdvisor } from './ai_advisor.js';
import { HistoryManager } from './history_manager.js';

import { DashboardManager } from './dashboard.js';
import { generateRiskMatrix } from './risk_matrix.js';

// Global Simulator Instance
let stressSim = null;
let bundler = null;

// Inputs
const inputs = {
    productCost: document.getElementById('productCost'),
    shippingCost: document.getElementById('shippingCost'),
    cpa2: document.getElementById('cpa2'), // CPA Real
    deliveryRate: document.getElementById('deliveryRate'),
    profitMargin: document.getElementById('profitMargin'),

    // Cash Flow Inputs
    dailyAdSpend: document.getElementById('dailyAdSpend'),
    paymentDelay: document.getElementById('paymentDelay'),
    taxRate: document.getElementById('taxRate')
};

// Outputs
const outputs = {
    // Pricing Strategy
    totalCosts: document.getElementById('resTotalCosts'),
    suggestedUtility: document.getElementById('resSuggestedUtility'),
    suggestedPrice: document.getElementById('resSuggestedPrice'),

    // COD Metrics
    breakEvenCPA: document.getElementById('resBreakEvenCPA'),
    breakEvenROAS: document.getElementById('resBreakEvenROAS'),
    weightedMargin: document.getElementById('resWeightedMargin'),
    netProfit: document.getElementById('resNetProfit'),

    // Cash Flow Metrics
    maxCapital: document.getElementById('resMaxCapital'),
    breakEvenDay: document.getElementById('resBreakEvenDay'),
    dailyFlow: document.getElementById('resDailyflow'),
    runway: document.getElementById('resRunway')
};

// Reset Button
const btnReset = document.getElementById('btnReset');

function formatCurrency(num) {
    return '$ ' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function calculate() {
    // 1. Get Input Values
    const valProduct = parseFloat(inputs.productCost.value) || 0;
    const valShipping = parseFloat(inputs.shippingCost.value) || 0;
    const valCPA = parseFloat(inputs.cpa2.value) || 0;
    const valDeliveryRate = parseFloat(inputs.deliveryRate.value) || 0.75;
    const valMargin = parseFloat(inputs.profitMargin.value) || 0.25;

    const valAdSpend = parseFloat(inputs.dailyAdSpend.value) || 50;
    const valDelay = parseFloat(inputs.paymentDelay.value) || 7;
    const valTaxRate = parseFloat(inputs.taxRate.value) || 0;

    // 2. Pricing Strategy Calculation
    const adjShipping = valShipping / valDeliveryRate;
    const totalOpsCost = valProduct + adjShipping + valCPA;
    const utility = totalOpsCost * valMargin;
    const suggestedPrice = totalOpsCost + utility;

    // 3. COD Profitability Analysis
    const codParams = {
        sellingPrice: suggestedPrice,
        productCost: valProduct,
        shippingCost: valShipping,
        platformFee: 0,
        deliveryRate: valDeliveryRate,
        currentCPA: valCPA,
        taxRate: valTaxRate
    };

    const codResults = calculateCODMethrics(codParams);

    // 4. Cash Flow Analysis
    const weightedMargin = codResults.details.weightedAverageMargin;
    const effectiveUnitCost = suggestedPrice - weightedMargin;

    const cfParams = {
        dailyAdSpend: valAdSpend,
        cpa: valCPA || 1, // Avoid div by zero
        sellingPrice: suggestedPrice,
        totalUnitCost: effectiveUnitCost,
        paymentDelayDays: valDelay
    };

    const cfResults = calculateCashFlow(cfParams);

    // 5. Update UI - Main
    outputs.totalCosts.innerText = formatCurrency(totalOpsCost);
    outputs.suggestedUtility.innerText = formatCurrency(utility);
    outputs.suggestedPrice.innerText = formatCurrency(suggestedPrice);

    outputs.breakEvenCPA.innerText = formatCurrency(codResults.breakEvenCPA);
    outputs.breakEvenROAS.innerText = codResults.breakEvenROAS === Infinity ? '∞' : codResults.breakEvenROAS.toFixed(2) + 'x';
    outputs.weightedMargin.innerText = formatCurrency(weightedMargin);
    outputs.netProfit.innerText = formatCurrency(codResults.netProfitPerOrder);

    outputs.maxCapital.innerText = formatCurrency(cfResults.maxCapitalRequired);
    outputs.breakEvenDay.innerText = cfResults.breakEvenDay ? `Día ${cfResults.breakEvenDay}` : "Nunca";
    outputs.dailyFlow.innerText = formatCurrency(cfResults.dailyNetProfit);
    outputs.runway.innerText = cfResults.runwayDays + " días";

    // Styling
    if (codResults.isProfitable) {
        outputs.netProfit.style.color = "var(--success)";
    } else {
        outputs.netProfit.style.color = "var(--danger)";
    }

    if (cfResults.dailyNetProfit > 0) {
        outputs.dailyFlow.style.color = "var(--success)";
    } else {
        outputs.dailyFlow.style.color = "var(--danger)";
    }

    if (parseInt(cfResults.runwayDays) < 30) {
        outputs.runway.style.color = "var(--danger)";
    } else {
        outputs.runway.style.color = "var(--success)";
    }

    // 5.1 Calculate & Render Risk Matrix
    const matrixData = generateRiskMatrix(codParams);
    renderMatrixTable(matrixData);

    // 6. Update Stress Simulator Base Values
    if (stressSim) {
        stressSim.updateBaseValues(codParams);
    }

    // 7. Update Bundle Builder (New Feature)
    if (bundler) {
        bundler.updateBaseValues({
            unitPrice: suggestedPrice,
            productCost: valProduct,
            shippingCost: valShipping,
            cpa: valCPA,
            unitProfit: codResults.netProfitPerOrder
        });
    }
}

// ---- PERSISTENCE LOGIC ----

function saveCurrentState() {
    const data = {};
    Object.keys(inputs).forEach(key => {
        if (inputs[key]) {
            data[key] = inputs[key].value;
        }
    });
    PersistenceManager.save(data);
}

function loadSavedState() {
    const savedData = PersistenceManager.load();
    if (savedData) {
        Object.keys(savedData).forEach(key => {
            if (inputs[key]) {
                inputs[key].value = savedData[key];
            }
        });
    }
}

function handleReset() {
    if (confirm('¿Estás seguro de borrar todos los datos?')) {
        PersistenceManager.clear();
        location.reload(); // Simple reload to reset everything
    }
}

// ---------------------------

// Add event listeners
Object.keys(inputs).forEach(key => {
    const input = inputs[key];
    if (input) {
        input.addEventListener('input', () => {
            calculate();
            saveCurrentState(); // Auto-save on change
        });
    }
});

function renderMatrixTable(data) {
    const container = document.getElementById('riskMatrixContainer');
    if (!container) return;

    let html = `<table class="w-full text-[10px] text-center border-collapse">`;

    // Header
    html += `<thead><tr><th class="p-1 text-slate-500">Deliv \\ CPA</th>`;
    // Asumimos que todas usan los mismos multiplicadores, tomamos la primera fila
    if (data.length > 0) {
        data[0].columns.forEach(col => {
            html += `<th class="p-1 text-slate-500">$${Math.round(col.cpaSimulated)}</th>`;
        });
    }
    html += `</tr></thead><tbody>`;

    // Rows
    data.forEach(row => {
        html += `<tr class="border-t border-white/5">`;
        html += `<td class="p-1 font-bold text-slate-400">${row.deliveryRate}</td>`;

        row.columns.forEach(item => {
            const colorClass = item.isProfitable ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10';
            html += `<td class="p-1 ${colorClass} rounded m-0.5">$${Math.round(item.profit)}</td>`;
        });

        html += `</tr>`;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;
}

// Setup Reset Button
if (btnReset) {
    btnReset.addEventListener('click', handleReset);
}

// Window global for toggle
window.toggleAdvanced = function () {
    const el = document.getElementById('advancedSettings');
    el.classList.toggle('open');
};

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    // 1. Load Data first
    loadSavedState();

    // 2. Init Simulator
    stressSim = new StressSimulator({
        sliderCpa: 'sliderCostoAds',
        sliderDelivery: 'sliderTasaEntrega',
        sliderPrice: 'sliderPrecio',
        displayCpa: 'dispSimCpa',
        displayDelivery: 'dispSimDelivery',
        displayPrice: 'dispSimPrice',
        resultCard: 'simResultCard',
        resultText: 'simResultText',
        resultValue: 'gananciaSimulada'
    });

    // 2.1 Init Bundler
    bundler = new BundleBuilder({
        inputDisc2: 'bundinputDisc2',
        inputDisc3: 'bundinputDisc3',
        outPrice1: 'bundPrice1',
        outProfit1: 'bundProfit1',
        outPrice2: 'bundPrice2',
        outProfit2: 'bundProfit2',
        outPrice3: 'bundPrice3',
        outProfit3: 'bundProfit3'
    });

    // 2.2 Init AI Advisor
    new AIAdvisor(
        {
            btnAnalyze: 'btnAiAnalyze',
            resultContainer: 'aiResultContainer',
            resultText: 'aiResultText'
        },
        () => {
            // Data Provider Callback
            const p = (id) => parseFloat(document.getElementById(id).innerText.replace(/[^0-9.-]+/g, "")) || 0;
            const val = (id) => parseFloat(document.getElementById(id).value) || 0;

            return {
                suggestedPrice: p('resSuggestedPrice'),
                productCost: val('productCost'),
                shippingCost: val('shippingCost'),
                netProfit: p('resNetProfit'),
                breakEvenROAS: p('resBreakEvenROAS'),
                profitMargin: val('profitMargin') * 100 // Convert .25 to 25
            };
        }
    );



    // 2.3 Init History Manager
    new HistoryManager(
        {
            btnSave: 'btnSaveScenario',
            btnOpenDrawer: 'btnToggleHistory',
            btnCloseDrawer: 'btnCloseHistory',
            drawer: 'historyDrawer',
            listContainer: 'historyList'
        },
        // List of Inputs to Save
        [
            'productCost', 'shippingCost', 'cpa2',
            'deliveryRate', 'profitMargin',
            'dailyAdSpend', 'paymentDelay',
            'sliderCostoAds', 'sliderTasaEntrega', 'sliderPrecio',
            'bundinputDisc2', 'bundinputDisc3'
        ],
        {
            onLoad: () => {
                // Determine if we need to call logic based on restored values
                calculate();
                // Also trigger simulation updates if sliders changed
                if (stressSim) stressSim.sliders.cpa.dispatchEvent(new Event('input')); // Hacky trigger? 
                // Better: rely on calculate() doing the heavy lifting, but sliders might need explicit re-fire or init.
                // The 'calculate()' function inside logic.js updates everything based on inputs. 
                // Sliders in stress_logic usually attach 'input' listener. 
                // We might need to manually trigger change events if calculate() doesn't pull from slider inputs directly?
                // Actually calculate() pulls from slider VALUES? Let's check logic.
                // Re-reading logic (from memory): logic.js calculate() calls stressSim.updateBaseValues() but stress sim logic mostly reacts to slider changes.
                // Let's force a refresh of the simulator UI
                if (stressSim) {
                    stressSim.updateDisplays();
                    stressSim.calculate();
                }
                if (bundler) bundler.calculate();
            }
        }
    );

    // 2.4 Init Dashboard (SaaS LayoutRouter)
    new DashboardManager();

    // Tab Switching Logic
    window.switchTab = function (tabName) {
        const tabFinanzas = document.getElementById('tab-finanzas');
        const tabBundles = document.getElementById('tab-bundles');
        const btnFinanzas = document.getElementById('btn-tab-finanzas');
        const btnBundles = document.getElementById('btn-tab-bundles');

        // Reset styles (Inactive State)
        const inactiveClass = "text-slate-400 hover:text-white bg-transparent".split(' ');
        const activeClass = "text-cyan-400 bg-cyan-500/20".split(' ');

        function setActive(btn, isActive) {
            if (isActive) {
                btn.classList.remove(...inactiveClass);
                btn.classList.add(...activeClass);
            } else {
                btn.classList.remove(...activeClass);
                btn.classList.add(...inactiveClass);
            }
        }

        if (tabName === 'finanzas') {
            tabFinanzas.classList.remove('hidden');
            tabBundles.classList.add('hidden');
            setActive(btnFinanzas, true);
            setActive(btnBundles, false);
        } else {
            tabFinanzas.classList.add('hidden');
            tabBundles.classList.remove('hidden');
            setActive(btnFinanzas, false);
            setActive(btnBundles, true);
        }
    };

    // Initial calculation
    calculate();
});