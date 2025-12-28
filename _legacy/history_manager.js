/**
 * History Manager Module
 * Handles saving, loading, and deleting product scenarios using localStorage.
 */
export class HistoryManager {
    constructor(uiIds, inputIds, callbacks) {
        this.btnSave = document.getElementById(uiIds.btnSave);
        this.btnOpenDrawer = document.getElementById(uiIds.btnOpenDrawer);
        this.btnCloseDrawer = document.getElementById(uiIds.btnCloseDrawer);
        this.drawer = document.getElementById(uiIds.drawer);
        this.listContainer = document.getElementById(uiIds.listContainer);

        this.inputIds = inputIds; // Array of input IDs to save/load
        this.onLoad = callbacks.onLoad; // Function to trigger calculation after loading

        this.storageKey = 'drop_calc_history';
        this.scenarios = this.loadFromStorage();

        this.initListeners();
        this.renderList();
    }

    initListeners() {
        if (this.btnSave) {
            this.btnSave.addEventListener('click', () => this.saveScenario());
        }
        if (this.btnOpenDrawer) {
            this.btnOpenDrawer.addEventListener('click', () => this.toggleDrawer(true));
        }
        if (this.btnCloseDrawer) {
            this.btnCloseDrawer.addEventListener('click', () => this.toggleDrawer(false));
        }

        // Close on click outside (simple implementation)
        /* document.addEventListener('click', (e) => {
            if (!this.drawer.contains(e.target) && !this.btnOpenDrawer.contains(e.target) && !this.drawer.classList.contains('translate-x-full')) {
               this.toggleDrawer(false);
            }
        }); */
    }

    toggleDrawer(show) {
        if (show) {
            this.drawer.classList.remove('translate-x-full');
        } else {
            this.drawer.classList.add('translate-x-full');
        }
    }

    loadFromStorage() {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : [];
    }

    saveToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.scenarios));
    }

    saveScenario() {
        const name = prompt("Nombre del Escenario (ej. 'Collar Perro'):", "Nuevo Producto");
        if (!name) return;

        // Capture Data
        const data = {};
        this.inputIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) data[id] = el.value;
        });

        // Add Metrics for Preview (optional, reading standard result IDs)
        const netProfitStr = document.getElementById('resNetProfit')?.innerText || "$0";

        const newScenario = {
            id: Date.now(),
            date: new Date().toLocaleDateString(),
            name: name,
            data: data,
            previewProfit: netProfitStr
        };

        this.scenarios.unshift(newScenario); // Add to top
        this.saveToStorage();
        this.renderList();

        // Show Toast (Simple alert for now or custom toast if requested)
        this.showToast("Escenario Guardado");
        this.toggleDrawer(true);
    }

    deleteScenario(id) {
        if (confirm('¿Eliminar este escenario?')) {
            this.scenarios = this.scenarios.filter(item => item.id !== id);
            this.saveToStorage();
            this.renderList();
        }
    }

    loadScenario(id) {
        const scenario = this.scenarios.find(item => item.id === id);
        if (!scenario) return;

        // Populate Inputs
        Object.keys(scenario.data).forEach(key => {
            const el = document.getElementById(key);
            if (el) el.value = scenario.data[key];
        });

        // Trigger Calc via Callback
        if (this.onLoad) this.onLoad();

        this.showToast("Escenario Cargado");
        this.toggleDrawer(false);
    }

    renderList() {
        if (!this.listContainer) return;

        this.listContainer.innerHTML = '';

        if (this.scenarios.length === 0) {
            this.listContainer.innerHTML = '<p class="text-slate-500 text-center text-sm py-10">No hay escenarios guardados.</p>';
            return;
        }

        this.scenarios.forEach(item => {
            const card = document.createElement('div');
            card.className = "bg-slate-900/50 border border-white/5 rounded-xl p-4 mb-3 hover:border-cyan-500/30 transition-all group";

            card.innerHTML = `
                <div class="flex justify-between items-center mb-2">
                    <h4 class="font-bold text-slate-200 text-sm">${item.name}</h4>
                    <span class="text-[10px] text-slate-500">${item.date}</span>
                </div>
                <div class="flex justify-between items-center">
                    <div class="text-xs text-slate-400">Profit: <span class="text-emerald-400 font-bold">${item.previewProfit}</span></div>
                    
                    <div class="flex gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button class="btn-load p-1.5 hover:bg-cyan-500/20 rounded-lg text-cyan-400" title="Cargar">
                           <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                        </button>
                        <button class="btn-delete p-1.5 hover:bg-rose-500/20 rounded-lg text-rose-400" title="Eliminar">
                           <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                    </div>
                </div>
            `;

            // Note: Event delegation is better, but this works for direct binding
            card.querySelector('.btn-load').addEventListener('click', () => this.loadScenario(item.id));
            card.querySelector('.btn-delete').addEventListener('click', () => this.deleteScenario(item.id));

            this.listContainer.appendChild(card);
        });
    }

    showToast(msg) {
        // Create simple toast
        const toast = document.createElement('div');
        toast.className = "fixed bottom-5 right-5 bg-slate-900 border border-cyan-500/50 text-cyan-300 px-4 py-2 rounded-xl shadow-2xl z-[60] animate-fade-in-up text-sm font-medium";
        toast.innerText = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2500);
    }
}
