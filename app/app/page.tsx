'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { HomeView } from '@/components/HomeView';
import { TasksView } from '@/components/TasksView';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { DailyControlView } from '@/components/DailyControlView';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { calculateCODMethrics } from '@/lib/cod_logic';
import { calculateCashFlow } from '@/lib/cashflow_logic';
import { calculateBundles } from '@/lib/bundle_logic';
import {
  LayoutDashboard, Calculator, BarChart3, Zap, Settings, History,
  ChevronLeft, Sparkles, DollarSign, TrendingUp, AlertTriangle, CheckCircle, ClipboardList
} from 'lucide-react';

// Exported type for HistoryDrawer
export interface SavedScenario {
  id: string;
  name: string;
  date: number;
  data: {
    params: CalculatorParams;
    results: any;
  };
}

interface CalculatorParams {
  productCost: number;
  shippingCost: number;
  cpa: number;
  deliveryRate: number;
  profitMargin: number;
  taxRate: number;
  dailyAdSpend: number;
  paymentDelay: number;
}

const DEFAULT_PARAMS: CalculatorParams = {
  productCost: 0,
  shippingCost: 0,
  cpa: 0,
  deliveryRate: 0.75,
  profitMargin: 0.30,
  taxRate: 0.05,
  dailyAdSpend: 0,
  paymentDelay: 0
};

export default function Home() {
  // Navigation & UI State
  const [currentView, setCurrentView] = useState('home');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Calculator State
  const [params, setParams] = useState<CalculatorParams>(DEFAULT_PARAMS);
  const [history, setHistory] = useState<SavedScenario[]>([]);
  const [bundleDiscounts, setBundleDiscounts] = useState({ discount2: 10, discount3: 20 });
  const [calcTab, setCalcTab] = useState<'cashflow' | 'bundles'>('cashflow');

  // Hydration fix
  useEffect(() => setMounted(true), []);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('calc_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load history', e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('calc_history', JSON.stringify(history));
    }
  }, [history]);

  // Calculate results (LÓGICA LEGACY RESTAURADA)
  const results = useMemo(() => {
    // 1. Get safe values
    const valProduct = params.productCost || 0;
    const valShipping = params.shippingCost || 0;
    const valCPA = params.cpa || 0;
    const valDeliveryRate = params.deliveryRate || 0.75;
    const valMargin = params.profitMargin || 0.25;
    const valTaxRate = params.taxRate || 0;
    const valAdSpend = params.dailyAdSpend || 0;
    const valDelay = params.paymentDelay || 0;

    // 2. Pricing Strategy Calculation (EXACTO DEL LEGACY)
    const adjShipping = valDeliveryRate > 0 ? valShipping / valDeliveryRate : valShipping;
    const totalOpsCost = valProduct + adjShipping + valCPA;
    const utility = totalOpsCost * valMargin;
    const suggestedPrice = totalOpsCost + utility;

    // 3. COD Profitability Analysis (usando calculateCODMethrics)
    const codResults = calculateCODMethrics({
      sellingPrice: suggestedPrice,
      productCost: valProduct,
      shippingCost: valShipping,
      platformFee: 0,
      deliveryRate: valDeliveryRate,
      currentCPA: valCPA,
      taxRate: valTaxRate
    });

    // 4. Cash Flow Analysis
    const weightedMargin = codResults.details.weightedAverageMargin;
    const effectiveUnitCost = suggestedPrice - weightedMargin;
    const capitalRequired = valAdSpend * valDelay;

    const cashFlow = calculateCashFlow({
      dailyAdSpend: valAdSpend,
      cpa: valCPA || 1,
      sellingPrice: suggestedPrice,
      totalUnitCost: effectiveUnitCost,
      paymentDelayDays: valDelay,
      initialCapital: capitalRequired
    });

    return {
      totalOpsCost,
      utility,
      sellingPrice: suggestedPrice,
      ...codResults,
      capitalRequired,
      cashFlow
    };
  }, [params]);

  // Calculate bundles
  const bundles = useMemo(() => {
    return calculateBundles({
      unitPrice: results.sellingPrice,
      productCost: params.productCost,
      shippingCost: params.shippingCost,
      cpa: params.cpa,
      discount2: bundleDiscounts.discount2,
      discount3: bundleDiscounts.discount3
    });
  }, [results.sellingPrice, params.productCost, params.shippingCost, params.cpa, bundleDiscounts]);  // History handlers
  const handleSaveScenario = (name: string) => {
    const newScenario: SavedScenario = {
      id: Date.now().toString(),
      name,
      date: Date.now(),
      data: { params, results }
    };
    setHistory([newScenario, ...history]);
  };

  const handleDeleteScenario = (id: string) => {
    setHistory(history.filter(s => s.id !== id));
  };

  const handleLoadScenario = (data: any) => {
    if (data.params) {
      setParams(data.params);
    }
  };

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);
  };

  // Navigation Button Component
  const NavBtn = ({ id, icon, label }: { id: string; icon: React.ReactNode; label: string }) => (
    <button
      onClick={() => setCurrentView(id)}
      className={`
                relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group w-full
                ${currentView === id
          ? 'bg-gradient-to-r from-[#FB923C]/30 to-[#FACC15]/10 border border-white/20 text-white shadow-[0_0_20px_rgba(251,146,60,0.3)] backdrop-blur-md'
          : 'text-slate-400 hover:bg-white/10 hover:text-white'}
                ${!isSidebarOpen && 'justify-center'}
            `}
    >
      <span className="flex-shrink-0">{icon}</span>
      <span className={`
                font-medium text-sm whitespace-nowrap transition-all duration-300
                ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden'}
            `}>
        {label}
      </span>
      {/* Tooltip when collapsed */}
      {!isSidebarOpen && (
        <div className="absolute left-16 bg-[#1F2433] text-white text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap border border-white/10 shadow-xl">
          {label}
        </div>
      )}
    </button>
  );

  if (!mounted) return null;

  return (
    <div className="flex h-screen w-full overflow-hidden font-sans antialiased">

      {/* --- SIDEBAR DINÁMICO (Floating Glass) --- */}
      <aside className={`
                fixed top-4 left-4 bottom-4 z-40
                flex flex-col py-6 transition-all duration-300 ease-in-out
                rounded-[30px] border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]
                backdrop-blur-xl bg-gradient-to-b from-white/10 to-white/5
                ${isSidebarOpen ? 'w-64 px-4' : 'w-20 px-2'}
            `}>
        {/* Header + Toggle */}
        <div className={`flex items-center mb-10 ${isSidebarOpen ? 'justify-between px-2' : 'justify-center'}`}>
          {isSidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#FACC15] flex items-center justify-center text-white font-bold shadow-lg shadow-orange-500/20">G</div>
              <span className="font-bold text-white text-lg tracking-tight">G.Take</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
          >
            {isSidebarOpen
              ? <ChevronLeft size={20} />
              : <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#FACC15] flex items-center justify-center text-white font-bold">G</div>
            }
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 flex-1 w-full">
          <NavBtn id="home" icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <NavBtn id="tasks" icon="☑️" label="Misiones" />
          <NavBtn id="calculator" icon={<Calculator size={20} />} label="Calculadora" />
          <NavBtn id="daily" icon={<ClipboardList size={20} />} label="Control Diario" />
          <NavBtn id="analytics" icon={<BarChart3 size={20} />} label="Analytics" />
          <NavBtn id="marketing" icon={<Sparkles size={20} />} label="Marketing AI" />
        </nav>

        {/* Footer */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => setIsHistoryOpen(true)}
            className={`
                            flex items-center gap-3 p-3 rounded-xl transition-all text-slate-300 hover:bg-white/10 hover:text-white w-full
                            ${!isSidebarOpen && 'justify-center'}
                        `}
          >
            <History size={20} />
            <span className={`text-sm font-medium ${isSidebarOpen ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>Historial</span>
          </button>
          <NavBtn id="settings" icon={<Settings size={20} />} label="Ajustes" />
        </div>
      </aside>

      {/* --- CONTENIDO PRINCIPAL (Margen Dinámico) --- */}
      <main className={`
                flex-1 h-full overflow-y-auto relative custom-scrollbar transition-all duration-300 ease-in-out
                bg-gradient-to-br from-[#001D39] via-[#04284b] to-[#01152b]
                ${isSidebarOpen ? 'ml-64' : 'ml-20'}
            `}>
        {/* Background Glow */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
<div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-[#FB923C]/10 rounded-full blur-[120px]"></div>
           <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-[#FACC15]/10 rounded-full blur-[120px]"></div>
        </div>

        <div className="p-8 lg:p-12 relative z-10 max-w-[1600px] mx-auto">

          {/* HOME VIEW */}
          {currentView === 'home' && (
            <HomeView onNavigate={setCurrentView} />
          )}

          {/* TASKS VIEW */}
          {currentView === 'tasks' && (
            <TasksView />
          )}

          {/* CALCULATOR VIEW */}
          {currentView === 'calculator' && (
            <div className="animate-in fade-in duration-500 space-y-6">

              {/* HERO: Price Display */}
              <div className="relative overflow-hidden rounded-[40px] bg-gradient-to-br from-[#0d1321] via-[#131a2e] to-[#0a0f1a] border border-orange-500/10 p-8 lg:p-10">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-orange-500/5 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-0 right-0 w-[200px] h-[200px] bg-yellow-600/10 rounded-full blur-[80px]"></div>

                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
                  {/* Left: Title */}
                  <div className="text-center lg:text-left">
                    <p className="text-slate-400 text-sm mb-1">Precio de Venta Sugerido</p>
                    <div className="text-5xl lg:text-7xl font-bold text-white tracking-tight">
                      {formatMoney(results.sellingPrice)}
                    </div>
                    {/* Dual Metrics: Markup + Net Profit */}
                    <div className="flex flex-wrap gap-3 mt-4 justify-center lg:justify-start">
                      <div className="px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20">
                        <span className="text-[10px] text-orange-400 uppercase mr-2">Markup/Venta</span>
                        <span className="text-sm font-bold text-orange-400">{formatMoney(results.utility)}</span>
                      </div>
                      <div className={`px-4 py-2 rounded-full ${results.isProfitable ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-rose-500/10 border border-rose-500/20'}`}>
                        <span className={`text-[10px] uppercase mr-2 ${results.isProfitable ? 'text-emerald-400' : 'text-rose-400'}`}>Utilidad Neta</span>
                        <span className={`text-sm font-bold ${results.isProfitable ? 'text-emerald-400' : 'text-rose-400'}`}>{formatMoney(results.netProfitPerOrder)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick Metrics Pills */}
                  <div className="flex flex-wrap justify-center lg:justify-end gap-3">
                    <MetricPill label="ROAS" value={`${results.breakEvenROAS.toFixed(1)}x`} />
                    <MetricPill label="CPA Límite" value={formatMoney(results.breakEvenCPA)} />
                    <MetricPill label="Margen Pond." value={formatMoney(results.details.weightedAverageMargin)} accent />
                  </div>
                </div>
              </div>

              {/* INPUTS SECTION */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Costs Card */}
                <div className="bg-[#111827]/80 backdrop-blur-xl rounded-[28px] border border-white/5 p-6">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-5">💰 Costos por Orden</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <FloatingInput label="Producto" value={params.productCost} onChange={(v) => setParams(p => ({ ...p, productCost: v }))} />
                    <FloatingInput label="Envío" value={params.shippingCost} onChange={(v) => setParams(p => ({ ...p, shippingCost: v }))} />
                    <FloatingInput label="CPA" value={params.cpa} onChange={(v) => setParams(p => ({ ...p, cpa: v }))} />
                  </div>
                </div>

                {/* Parameters Card */}
                <div className="bg-[#111827]/80 backdrop-blur-xl rounded-[28px] border border-white/5 p-6">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-5">⚙️ Parámetros</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <RangeInput label="Entrega" value={params.deliveryRate} min={0.1} max={1} step={0.01} unit="%" onChange={(v) => setParams(p => ({ ...p, deliveryRate: v }))} />
                    <RangeInput label="Margen" value={params.profitMargin} min={0.05} max={1} step={0.01} unit="%" onChange={(v) => setParams(p => ({ ...p, profitMargin: v }))} />
                    <RangeInput label="Impuesto" value={params.taxRate} min={0} max={0.5} step={0.01} unit="%" onChange={(v) => setParams(p => ({ ...p, taxRate: v }))} />
                  </div>
                </div>
              </div>

              {/* CASH FLOW / BUNDLES TOGGLE CARD */}
              <div className="bg-gradient-to-r from-[#111827]/90 to-[#0f172a]/90 backdrop-blur-xl rounded-[28px] border border-white/5 p-6">
                {/* Toggle Buttons */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCalcTab('cashflow')}
                      className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${calcTab === 'cashflow'
                        ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                        : 'bg-white/5 text-slate-500 border border-white/5 hover:text-white'
                        }`}
                    >
                      📊 Cash Flow
                    </button>
                    <button
                      onClick={() => setCalcTab('bundles')}
                      className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${calcTab === 'bundles'
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        : 'bg-white/5 text-slate-500 border border-white/5 hover:text-white'
                        }`}
                    >
                      📦 Bundles
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {calcTab === 'cashflow' ? '60 días' : 'Maximiza tu ticket'}
                  </span>
                </div>

                {/* CASH FLOW CONTENT */}
                {calcTab === 'cashflow' && (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                    <FloatingInput label="Ads/Día" value={params.dailyAdSpend} onChange={(v) => setParams(p => ({ ...p, dailyAdSpend: v }))} />
                    <FloatingInput label="Días Pago" value={params.paymentDelay} onChange={(v) => setParams(p => ({ ...p, paymentDelay: v }))} />
                    <StatBox label="Capital Req." value={formatMoney(results.cashFlow.maxCapitalRequired)} color="text-rose-400" />
                    <StatBox label="Break-Even" value={results.cashFlow.breakEvenDay ? `Día ${results.cashFlow.breakEvenDay}` : '—'} color="text-emerald-400" />
                    <StatBox label="Profit/Día" value={formatMoney(results.cashFlow.dailyNetProfit)} color={results.cashFlow.dailyNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'} />
                    <StatBox label="Runway" value={`${results.cashFlow.runwayDays} días`} color="text-indigo-400" />
                    <div className="col-span-2 h-14 flex items-end gap-[2px] bg-slate-900/50 rounded-2xl p-3 border border-white/5">
                      {results.cashFlow.chartData.slice(0, 24).map((point, i) => {
                        const maxAbs = Math.max(...results.cashFlow.chartData.map(p => Math.abs(p.balance)), 1);
                        const height = Math.abs(point.balance) / maxAbs * 100;
                        return (
                          <div
                            key={i}
                            className={`flex-1 rounded-sm transition-all ${point.balance >= 0 ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' : 'bg-gradient-to-t from-rose-600 to-rose-400'}`}
                            style={{ height: `${Math.max(height, 10)}%`, opacity: 0.6 + (i / 40) }}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* BUNDLES CONTENT */}
                {calcTab === 'bundles' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-900/50 rounded-2xl border border-white/5 p-4 text-center">
                      <p className="text-[10px] text-slate-500 uppercase mb-2">1 Unidad (Base)</p>
                      <p className="text-2xl font-bold text-white mb-1">{formatMoney(results.sellingPrice)}</p>
                      <p className={`text-sm font-semibold ${results.netProfitPerOrder >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        Profit: {formatMoney(results.netProfitPerOrder)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-900/30 to-slate-900/50 rounded-2xl border border-purple-500/20 p-4 text-center relative">
                      <div className="absolute top-2 right-2 px-2 py-0.5 bg-purple-500/20 rounded-full text-[9px] text-purple-400">-{bundleDiscounts.discount2}%</div>
                      <p className="text-[10px] text-purple-400 uppercase mb-2">2 Unidades</p>
                      <p className="text-2xl font-bold text-white mb-1">{formatMoney(bundles.bundle2.price)}</p>
                      <p className={`text-sm font-semibold ${bundles.bundle2.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        Profit: {formatMoney(bundles.bundle2.profit)}
                      </p>
                      <input type="range" min={0} max={30} value={bundleDiscounts.discount2} onChange={(e) => setBundleDiscounts(d => ({ ...d, discount2: parseInt(e.target.value) }))} className="w-full h-1 mt-3 bg-slate-700 rounded-full appearance-none cursor-pointer accent-purple-500" />
                    </div>
                    <div className="bg-gradient-to-br from-amber-900/30 to-slate-900/50 rounded-2xl border border-amber-500/20 p-4 text-center relative">
                      <div className="absolute top-2 right-2 px-2 py-0.5 bg-amber-500/20 rounded-full text-[9px] text-amber-400">-{bundleDiscounts.discount3}%</div>
                      <p className="text-[10px] text-amber-400 uppercase mb-2">3 Unidades</p>
                      <p className="text-2xl font-bold text-white mb-1">{formatMoney(bundles.bundle3.price)}</p>
                      <p className={`text-sm font-semibold ${bundles.bundle3.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        Profit: {formatMoney(bundles.bundle3.profit)}
                      </p>
                      <input type="range" min={0} max={40} value={bundleDiscounts.discount3} onChange={(e) => setBundleDiscounts(d => ({ ...d, discount3: parseInt(e.target.value) }))} className="w-full h-1 mt-3 bg-slate-700 rounded-full appearance-none cursor-pointer accent-amber-500" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ANALYTICS VIEW */}
          {currentView === 'analytics' && (
            <AnalyticsDashboard />
          )}

          {/* DAILY CONTROL VIEW */}
          {currentView === 'daily' && (
            <DailyControlView />
          )}

          {/* MARKETING AI VIEW */}
          {currentView === 'marketing' && (
            <div className="flex flex-col items-center justify-center h-[500px] bg-[#151925]/50 border border-white/5 rounded-[40px] animate-in fade-in">
              <div className="w-20 h-20 bg-purple-600/20 rounded-full flex items-center justify-center mb-6">
                <Sparkles size={40} className="text-purple-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Marketing AI</h2>
              <p className="text-slate-500 max-w-md text-center">Próximamente: Genera hooks virales, scripts de TikTok y copys para Facebook Ads.</p>
            </div>
          )}

          {/* SETTINGS VIEW */}
          {currentView === 'settings' && (
            <div className="flex flex-col items-center justify-center h-[500px] bg-[#151925]/50 border border-white/5 rounded-[40px] animate-in fade-in">
              <div className="w-20 h-20 bg-slate-600/20 rounded-full flex items-center justify-center mb-6">
                <Settings size={40} className="text-slate-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Ajustes</h2>
              <p className="text-slate-500 max-w-md text-center">Configura tu experiencia G.Take.</p>
            </div>
          )}

        </div>
      </main>

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onLoad={handleLoadScenario}
        history={history}
        onSave={handleSaveScenario}
        onDelete={handleDeleteScenario}
      />
    </div>
  );
}

// --- SUBCOMPONENTES ---

function InputField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const [inputValue, setInputValue] = React.useState(value === 0 ? '' : value.toString());

  React.useEffect(() => {
    setInputValue(value === 0 ? '' : value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    const num = parseFloat(val);
    onChange(isNaN(num) ? 0 : num);
  };

  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-2">{label}</label>
      <input
        type="text"
        inputMode="decimal"
        value={inputValue}
        onChange={handleChange}
        placeholder="0"
        className="w-full bg-[#0B0E14] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/20 transition-all outline-none"
      />
    </div>
  );
}

function SliderField({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <label className="text-xs font-medium text-slate-400">{label}</label>
        <span className="text-xs font-bold text-orange-400">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
      />
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  const colors: Record<string, string> = {
    blue: 'text-orange-400 border-orange-500/20',
    amber: 'text-amber-400 border-amber-500/20',
    purple: 'text-purple-400 border-purple-500/20',
    slate: 'text-slate-400 border-slate-500/20',
    emerald: 'text-emerald-400 border-emerald-500/20',
    rose: 'text-rose-400 border-rose-500/20'
  };
  return (
    <div className={`bg-[#151925]/80 backdrop-blur-xl border rounded-[20px] p-4 text-center ${colors[color]}`}>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-xl font-bold ${colors[color].split(' ')[0]}`}>{value}</p>
    </div>
  );
}

// Mini Components for Compact Calculator
function MiniInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="p-2 bg-white/5 rounded-lg">
      <label className="block text-[9px] text-slate-500 uppercase mb-1">{label}</label>
      <input
        type="text"
        inputMode="decimal"
        value={value || ''}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        placeholder="0"
        className="w-full bg-transparent text-sm font-bold text-white outline-none"
      />
    </div>
  );
}

function MiniSlider({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void }) {
  return (
    <div className="p-2 bg-white/5 rounded-lg">
      <div className="flex justify-between items-center mb-1">
        <label className="text-[9px] text-slate-500 uppercase">{label}</label>
        <span className="text-[10px] font-bold text-orange-400">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-orange-500"
      />
    </div>
  );
}

function MiniMetric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="p-2 bg-white/5 rounded-lg text-center">
      <p className="text-[9px] text-slate-500 uppercase mb-1">{label}</p>
      <p className={`text-sm font-bold ${color}`}>{value}</p>
    </div>
  );
}

// New Modern Components

function MetricPill({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`px-4 py-2 rounded-full border ${accent ? 'bg-orange-500/10 border-orange-500/30' : 'bg-white/5 border-white/10'}`}>
      <span className="text-[10px] text-slate-500 uppercase mr-2">{label}</span>
      <span className={`text-sm font-bold ${accent ? 'text-orange-400' : 'text-white'}`}>{value}</span>
    </div>
  );
}

function FloatingInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="relative bg-slate-900/50 rounded-2xl border border-white/5 p-3 hover:border-orange-500/20 transition-colors">
      <label className="block text-[10px] text-slate-500 uppercase tracking-wider mb-1">{label}</label>
      <input
        type="text"
        inputMode="decimal"
        value={value || ''}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        placeholder="0"
        className="w-full bg-transparent text-lg font-bold text-white outline-none placeholder-slate-700"
      />
    </div>
  );
}

function RangeInput({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div className="bg-slate-900/50 rounded-2xl border border-white/5 p-3">
      <div className="flex justify-between items-center mb-2">
        <label className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</label>
        <span className="text-sm font-bold text-orange-400">{(value * 100).toFixed(0)}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-orange-500"
      />
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-slate-900/50 rounded-2xl border border-white/5 p-3 text-center">
      <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-sm font-bold ${color}`}>{value}</p>
    </div>
  );
}
