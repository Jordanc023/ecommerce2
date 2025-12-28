/**
 * Dashboard & Router Logic
 * Handles sidebar navigation and generates analytics from saved scenarios.
 */
import { PersistenceManager } from './storage.js';

export class DashboardManager {
    constructor() {
        this.navCalculator = document.getElementById('nav-calculator');
        this.navAnalytics = document.getElementById('nav-analytics');
        this.navMarketing = document.getElementById('nav-marketing');

        this.viewCalculator = document.getElementById('view-calculator');
        this.viewAnalytics = document.getElementById('view-analytics');
        this.viewMarketing = document.getElementById('view-marketing');

        // Chart Instances
        this.charts = {
            ranking: null,
            costs: null,
            growth: null
        };

        // Growth Inputs
        this.growthInputs = {
            initial: document.getElementById('growthInitial'),
            rate: document.getElementById('growthRate'),
            months: document.getElementById('growthMonths'),
            reinvest: document.getElementById('growthReinvest'),
            dispMonths: document.getElementById('dispMonths'),
            dispReinvest: document.getElementById('dispReinvest'),
            finalCapital: document.getElementById('growthFinalCapital')
        };

        this.initListeners();
        this.initGrowthListeners();
        this.initMarketingListeners();

        // Initial render if we are already in analytics view? 
        // Or just let lazy load do it. But updateGrowth needs to run once to set UI defaults.
        this.updateGrowth();
    }

    initListeners() {
        if (this.navCalculator) {
            this.navCalculator.addEventListener('click', () => this.switchView('calculator'));
        }
        if (this.navAnalytics) {
            this.navAnalytics.addEventListener('click', () => this.switchView('analytics'));
        }
        if (this.navMarketing) {
            this.navMarketing.addEventListener('click', () => this.switchView('marketing'));
        }
    }

    switchView(viewName) {
        // Reset Nav Styles
        const activeClasses = ['bg-cyan-500/10', 'text-cyan-400', 'border-r-2', 'border-cyan-400'];
        const inactiveClasses = ['text-slate-500', 'hover:bg-slate-800', 'hover:text-slate-300'];

        const setNavActive = (el, active) => {
            if (active) {
                el.classList.remove(...inactiveClasses);
                el.classList.add(...activeClasses);
            } else {
                el.classList.remove(...activeClasses);
                el.classList.add(...inactiveClasses);
            }
        };

        if (viewName === 'calculator') {
            this.viewCalculator.classList.remove('hidden');
            this.viewAnalytics.classList.add('hidden');
            this.viewMarketing.classList.add('hidden');
            setNavActive(this.navCalculator, true);
            setNavActive(this.navAnalytics, false);
            setNavActive(this.navMarketing, false);
        } else if (viewName === 'marketing') {
            this.viewCalculator.classList.add('hidden');
            this.viewAnalytics.classList.add('hidden');
            this.viewMarketing.classList.remove('hidden');
            setNavActive(this.navCalculator, false);
            setNavActive(this.navAnalytics, false);
            setNavActive(this.navMarketing, true);
        } else {
            this.viewCalculator.classList.add('hidden');
            this.viewAnalytics.classList.remove('hidden');
            this.viewMarketing.classList.add('hidden');
            setNavActive(this.navCalculator, false);
            setNavActive(this.navAnalytics, true);
            setNavActive(this.navMarketing, false);

            // Load Data when opening view
            this.loadDashboardData();
        }
    }

    loadDashboardData() {
        const containerContent = document.getElementById('analytics-content');
        const containerEmpty = document.getElementById('analytics-empty');

        // 1. Get Data from LocalStorage
        const rawHistory = localStorage.getItem('drop_calc_history');
        const history = rawHistory ? JSON.parse(rawHistory) : [];

        // EMPTY STATE CHECK
        if (history.length === 0) {
            containerContent.classList.add('hidden');
            containerEmpty.classList.remove('hidden');
            return;
        }

        containerContent.classList.remove('hidden');
        containerEmpty.classList.add('hidden');

        // Helper to clean currency/percent strings
        const parseMoney = (str) => parseFloat(String(str).replace(/[^0-9.-]+/g, "")) || 0;

        // 2. Process Data
        let maxProfit = -Infinity;
        let starProduct = "--";
        let totalMargin = 0;
        let totalCapital = 0;

        // Aggregates for Average Cost Structure
        let sumProductCost = 0;
        let sumShipping = 0;
        let sumCPA = 0;
        let sumNetProfit = 0;

        const chartLabels = [];
        const chartProfits = [];

        history.forEach(item => {
            const data = item.data; // Raw Inputs map

            // Extract Values from saved inputs or preview
            const profitStr = item.previewProfit;
            const profit = parseMoney(profitStr);

            // Inputs (using logical IDs we saved in history_manager)
            const cost = parseFloat(data.productCost) || 0;
            const ship = parseFloat(data.shippingCost) || 0;
            const cpa = parseFloat(data.cpa2) || 0;
            const dailySpend = parseFloat(data.dailyAdSpend) || 0;
            const delay = parseFloat(data.paymentDelay) || 0;

            // --- KPI Logic ---

            // 1. Star Product
            if (profit > maxProfit) {
                maxProfit = profit;
                starProduct = item.name;
            }

            // 2. Margin % (Re-calculate approximatelly or rely on input if saved)
            let margin = parseFloat(data.profitMargin);
            totalMargin += margin;

            // 3. Capital (Approx: DailySpend * Delay)
            const capital = dailySpend * delay;
            totalCapital += capital;

            // --- Chart Data ---
            chartLabels.push(item.name);
            chartProfits.push(profit);

            sumProductCost += cost;
            sumShipping += ship;
            sumCPA += cpa;
            sumNetProfit += profit;
        });

        // Averages
        const count = history.length;
        const avgMargin = (totalMargin / count) * 100; // to percentage

        // 3. Update DOM KPIs
        document.getElementById('kpi-star-product').innerText = starProduct;
        document.getElementById('kpi-avg-margin').innerText = avgMargin.toFixed(1) + '%';
        document.getElementById('kpi-total-capital').innerText = '$' + totalCapital.toLocaleString('en-US', { minimumFractionDigits: 2 });

        // 4. Render Charts
        this.renderRankChart(chartLabels, chartProfits);
        this.renderCostChart(sumProductCost, sumShipping, sumCPA, sumNetProfit);
    }

    renderRankChart(labels, profits) {
        const ctx = document.getElementById('chartRanking');
        if (!ctx) return;

        if (this.charts.ranking) this.charts.ranking.destroy();

        // Limit to top 10
        const data = labels.map((l, i) => ({ label: l, val: profits[i] }));
        data.sort((a, b) => b.val - a.val); // Sort desc
        const finalLabels = data.slice(0, 10).map(d => d.label);
        const finalValues = data.slice(0, 10).map(d => d.val);

        this.charts.ranking = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: finalLabels,
                datasets: [{
                    label: 'Ganancia Neta ($)',
                    data: finalValues,
                    backgroundColor: '#22d3ee', // Cyan 400
                    borderRadius: 6,
                    barThickness: 20
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#0f172a',
                        titleColor: '#fff',
                        bodyColor: '#22d3ee',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#64748b' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    }

    renderCostChart(cost, ship, cpa, profit) {
        const ctx = document.getElementById('chartCosts');
        if (!ctx) return;

        if (this.charts.costs) this.charts.costs.destroy();

        this.charts.costs = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Producto', 'Envío', 'Ads (CPA)', 'Profit'],
                datasets: [{
                    data: [cost, ship, cpa, profit],
                    backgroundColor: [
                        '#3b82f6', // Blue 500
                        '#64748b', // Slate 500
                        '#f43f5e', // Rose 500 (Ads usually pain) or Cyan
                        '#34d399'  // Emerald 400 (Profit)
                    ],
                    borderColor: '#0f172a', // Match bg
                    borderWidth: 2,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: '#cbd5e1', font: { size: 11 }, usePointStyle: true }
                    }
                },
                cutout: '70%'
            }
        });
    }

    // --- GROWTH SIMULATOR ---

    initGrowthListeners() {
        const inputs = Object.values(this.growthInputs).filter(el => el instanceof HTMLElement);
        inputs.forEach(el => {
            el.addEventListener('input', () => this.updateGrowth());
        });
    }

    updateGrowth() {
        const initial = parseFloat(this.growthInputs.initial.value) || 0;
        const rate = parseFloat(this.growthInputs.rate.value) || 0;
        const months = parseFloat(this.growthInputs.months.value) || 6;
        const reinvest = parseFloat(this.growthInputs.reinvest.value) || 0;

        // Update Displays
        if (this.growthInputs.dispMonths) this.growthInputs.dispMonths.innerText = months;
        if (this.growthInputs.dispReinvest) this.growthInputs.dispReinvest.innerText = reinvest + '%';

        // Calculate Curve
        const labels = [];
        const data = [];
        let currentCapital = initial;

        for (let i = 0; i <= months; i++) {
            labels.push(`Mes ${i}`);
            data.push(currentCapital);

            if (i < months) {
                const profit = currentCapital * (rate / 100);
                const reinvestedAmount = profit * (reinvest / 100);
                currentCapital += reinvestedAmount;
            }
        }

        // Update Final KPI
        if (this.growthInputs.finalCapital) {
            this.growthInputs.finalCapital.innerText = '$' + currentCapital.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }

        // Render Chart
        this.renderGrowthChart(labels, data);
    }

    renderGrowthChart(labels, data) {
        const ctx = document.getElementById('chartGrowth');
        if (!ctx) return;

        if (this.charts.growth) this.charts.growth.destroy();

        this.charts.growth = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Capital Proyectado',
                    data: data,
                    borderColor: '#a855f7', // Purple 500
                    backgroundColor: 'rgba(168, 85, 247, 0.1)',
                    fill: true,
                    tension: 0.4, // Smooth curve
                    pointBackgroundColor: '#a855f7',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#a855f7'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: '#0f172a',
                        titleColor: '#fff',
                        bodyColor: '#a855f7',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1,
                        callbacks: {
                            label: function (context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(context.parsed.y);
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#64748b' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }

    // --- MARKETING GENERATOR ---

    initMarketingListeners() {
        const btn = document.getElementById('btnMktGenerate');
        if (btn) {
            btn.addEventListener('click', () => this.generateMarketingContent());
        }
    }

    generateMarketingContent() {
        const topicInput = document.getElementById('mktTopic');
        const typeSelect = document.getElementById('mktType');
        const resultContainer = document.getElementById('mktResultContainer');
        const output = document.getElementById('mktOutput');
        const btn = document.getElementById('btnMktGenerate');

        const topic = topicInput.value.trim() || 'Producto Genérico';
        const type = typeSelect.value;

        // 1. Loading State
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generando Magia...
        `;
        resultContainer.classList.add('hidden');

        // 2. Simulate Delay (1.5s)
        setTimeout(() => {
            let content = "";

            if (type === 'tiktok') {
                content = `🎥 GUION TIKTOK PARA: ${topic.toUpperCase()}

[HOOK VISUAL: Sosteniendo el producto frente a la cámara]
"STOP! 🛑 Si sigues usando [Solución Antigua], estás perdiendo tiempo."

[PROBLEMA: Mostrar el problema común rápidamente]
"Seguro te pasa que [Problema Agravado]. Es super frustrante, ¿verdad?"

[SOLUCIÓN: Usar el ${topic}]
"Por eso descubrí el ${topic}. Mira cómo funciona: [Demo rápida de 3 segundos]."

[BENEFICIO CLAVE]
"Literalmente me ahorra horas y el resultado es increíble."

[CTA]
"👉 Link en mi bio si quieres el tuyo antes de que se agote oootra vez."`;

            } else if (type === 'facebook') {
                content = `🔥 ATENCIÓN: ¿Estás cansado de luchar con [Problema]?

Presentamos: ${topic} - La solución definitiva. 🚀

💡 IMAGINA ESTO:
Poder resolver [Problema] en segundos sin esfuerzo. Eso es exactamente lo que hace el ${topic}.

✅ Beneficio 1: Ahorra tiempo.
✅ Beneficio 2: Fácil de usar.
✅ Beneficio 3: Garantía de satisfacción.

Miles de personas ya lo están usando. ¿Te vas a quedar atrás?

👇 PIDE EL TUYO AQUÍ CON 50% OFF 👇
[Enlace a la Tienda]`;

            } else if (type === 'email') {
                content = `ASUNTO: ¿Olvidaste esto? 👀 (${topic})

Hola,

Notamos que dejaste algo genial en tu carrito: El ${topic}.

Sabemos que la vida se pone ocupada, pero no queríamos que te perdieras esta oportunidad.

Tus beneficios te esperan:
- Envío Express 🚚
- Soporte 24/7 💬

Vuelve y completa tu pedido antes de que el carrito expire.

[BOTÓN: RECUPERAR MI CARRITO]

Saludos,
El equipo de DropCalc Store`;
            }

            // 3. Render
            output.value = content;
            resultContainer.classList.remove('hidden');

            // Restore Btn
            btn.disabled = false;
            btn.innerHTML = originalText;

        }, 1500);
    }
}
