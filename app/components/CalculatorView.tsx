'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { calculateCODMethrics } from '@/lib/cod_logic';
import { calculateCashFlow } from '@/lib/cashflow_logic';
import { calculateBundles } from '@/lib/bundle_logic';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { Sparkles, Settings, Activity, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

// --- TYPES ---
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

interface CalculatorViewProps {
    isHistoryOpen: boolean;
    setIsHistoryOpen: (isOpen: boolean) => void;
    history: SavedScenario[];
    setHistory: React.Dispatch<React.SetStateAction<SavedScenario[]>>;
}

export function CalculatorView({ isHistoryOpen, setIsHistoryOpen, history, setHistory }: CalculatorViewProps) {
    // --- STATE ---
    const [params, setParams] = useState<CalculatorParams>(DEFAULT_PARAMS);
    const [bundleDiscounts, setBundleDiscounts] = useState({ discount2: 10, discount3: 20 });
    const [calcTab, setCalcTab] = useState<'cashflow' | 'bundles'>('cashflow');
    const [newScenarioName, setNewScenarioName] = useState('');
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    // History is now managed by parent (page.tsx) - just sync to localStorage when it changes
    useEffect(() => {
        localStorage.setItem('calc_history', JSON.stringify(history));
    }, [history]);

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

    // --- CALCULATION LOGIC ---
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

        // 2. Pricing Strategy Calculation
        const adjShipping = valDeliveryRate > 0 ? valShipping / valDeliveryRate : valShipping;
        const totalOpsCost = valProduct + adjShipping + valCPA;
        const utility = totalOpsCost * valMargin;
        const suggestedPrice = totalOpsCost + utility;

        // 3. COD Profitability Analysis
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
            adjShipping,
            taxAmount: suggestedPrice * valTaxRate, // Estimate for visualisation
            ...codResults,
            capitalRequired,
            cashFlow
        };
    }, [params]);

    const bundles = useMemo(() => {
        return calculateBundles({
            unitPrice: results.sellingPrice,
            productCost: params.productCost,
            shippingCost: params.shippingCost,
            cpa: params.cpa,
            discount2: bundleDiscounts.discount2,
            discount3: bundleDiscounts.discount3
        });
    }, [results.sellingPrice, params.productCost, params.shippingCost, params.cpa, bundleDiscounts]);

    // Viability Score
    const viability = useMemo(() => {
        if (results.sellingPrice === 0) return { score: 0, label: 'No Data', color: 'text-slate-500' };
        const roas = results.breakEvenROAS;
        const margin = params.profitMargin;

        if (margin < 0.15 || roas > 5) return { score: 20, label: 'Impossible', color: 'text-rose-500' };
        if (margin < 0.25 || roas > 4) return { score: 40, label: 'Risky', color: 'text-amber-500' };
        if (margin < 0.35 || roas > 3) return { score: 70, label: 'Competitive', color: 'text-emerald-400' };
        return { score: 95, label: 'Excellent', color: 'text-brand-primary' };
    }, [results, params.profitMargin]);


    const formatMoney = (val: number) => {
        return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);
    };

    if (!mounted) return null;

    return (
        <div className="animate-in fade-in duration-500 space-y-8 pb-20">


            {/* --- SCENARIO SELECTOR (Glass Bar) --- */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white shadow-lg shadow-brand-primary/20">
                        <Activity size={20} />
                    </div>
                    <div>
                        <h2 className="text-white font-bold text-lg">Price Lab</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-slate-400 text-xs">Active Scenario:</span>
                            <select
                                className="bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-brand-lightest px-2 py-1 outline-none cursor-pointer hover:bg-white/10 transition-colors"
                                onChange={(e) => {
                                    const selected = history.find(h => h.id === e.target.value);
                                    if (selected) handleLoadScenario(selected.data);
                                }}
                                value={history.find(h => JSON.stringify(h.data.params) === JSON.stringify(params))?.id || ''}
                            >
                                <option value="" disabled>Custom Unsaved</option>
                                {history.map(h => (
                                    <option key={h.id} value={h.id} className="bg-slate-900 text-white">
                                        {h.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsHistoryOpen(true)}
                        className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-slate-300 text-xs font-bold uppercase tracking-wider hover:bg-white/10 hover:text-white transition-all flex items-center gap-2"
                    >
                        <Settings size={14} /> Manage
                    </button>

                    {/* Quick Save Input */}
                    <div className="flex items-center bg-brand-primary/10 border border-brand-primary/20 rounded-xl p-1 pl-3 focus-within:border-brand-primary/50 focus-within:bg-brand-primary/20 transition-all">
                        <input
                            type="text"
                            placeholder="Name & Save..."
                            className="bg-transparent border-none text-xs font-bold text-white placeholder-brand-light/40 outline-none w-32"
                            value={newScenarioName}
                            onChange={(e) => setNewScenarioName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && newScenarioName.trim()) {
                                    handleSaveScenario(newScenarioName);
                                    setNewScenarioName('');
                                }
                            }}
                        />
                        <button
                            onClick={() => {
                                if (newScenarioName.trim()) {
                                    handleSaveScenario(newScenarioName);
                                    setNewScenarioName('');
                                }
                            }}
                            disabled={!newScenarioName.trim()}
                            className="p-1.5 rounded-lg bg-brand-primary text-brand-darkest hover:bg-white hover:text-brand-darkest disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Sparkles size={14} />
                        </button>
                    </div>
                </div>
            </div>

            {/* --- HERO: GLASS PRICE LAB --- */}
            <div className="relative overflow-hidden rounded-[40px] bg-gradient-to-br from-[#0a0a0a] via-[#111] to-[#0a0a0a] border border-white/10 p-8 lg:p-10 shadow-2xl shadow-black/50">
                {/* Ambient Glows */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[200px] bg-brand-primary/10 rounded-full blur-[120px] pointer-events-none"></div>

                <div className="relative z-10 flex flex-col gap-10">

                    {/* Top Row: Price & Viability */}
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                                    Suggested Selling Price
                                </span>
                            </div>
                            <div className="text-6xl lg:text-7xl font-bold text-white tracking-tighter flex items-baseline gap-4">
                                {formatMoney(results.sellingPrice)}
                                <span className={`text-lg font-medium ${viability.color} border border-white/10 px-3 py-1 rounded-full bg-white/5`}>
                                    {viability.label}
                                </span>
                            </div>
                        </div>

                        {/* Interactive Sliders (The Engine) */}
                        <div className="flex-1 w-full lg:max-w-md space-y-6 bg-white/5 p-6 rounded-3xl border border-white/5">
                            <GlassSlider
                                label="Target Margin"
                                value={params.profitMargin}
                                min={0.05}
                                max={0.8}
                                step={0.01}
                                unit="%"
                                onChange={(v) => setParams(p => ({ ...p, profitMargin: v }))}
                            />
                            <div className="h-px bg-white/5 w-full my-2"></div>
                            <GlassSlider
                                label="Delivery Rate"
                                value={params.deliveryRate}
                                min={0.3}
                                max={1}
                                step={0.01}
                                unit="%"
                                onChange={(v) => setParams(p => ({ ...p, deliveryRate: v }))}
                            />
                        </div>
                    </div>

                    {/* DNA BAR: Cost Visualization */}
                    <div className="space-y-3">
                        <div className="flex justify-between text-xs text-slate-400 uppercase font-bold tracking-wider">
                            <span>Price Composition (DNA)</span>
                            <span>Total: {formatMoney(results.sellingPrice)}</span>
                        </div>
                        <PriceDnaBar
                            segments={[
                                { label: 'Product', value: params.productCost, color: 'bg-indigo-500' },
                                { label: 'Shipping', value: results.adjShipping, color: 'bg-blue-500' },
                                { label: 'CPA', value: params.cpa, color: 'bg-purple-500' },
                                { label: 'Tax', value: results.taxAmount, color: 'bg-slate-500' },
                                { label: 'Profit', value: results.netProfitPerOrder, color: 'bg-emerald-500', glow: true }
                            ]}
                            total={results.sellingPrice}
                            formatMoney={formatMoney}
                        />
                    </div>
                </div>
            </div>

            {/* --- INPUTS & PARAMETERS --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left: Base Costs */}
                <div className="lg:col-span-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[30px] p-6 flex flex-col gap-6">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Settings size={16} className="text-brand-primary" />
                        Base Costs
                    </h3>
                    <FloatingInput label="Product Cost" value={params.productCost} onChange={(v) => setParams(p => ({ ...p, productCost: v }))} icon="$" />
                    <FloatingInput label="Shipping Avg" value={params.shippingCost} onChange={(v) => setParams(p => ({ ...p, shippingCost: v }))} icon="$" />
                    <FloatingInput label="Target CPA" value={params.cpa} onChange={(v) => setParams(p => ({ ...p, cpa: v }))} icon="$" />
                </div>

                {/* Right: Detailed Projections */}
                <div className="lg:col-span-8 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[30px] p-6">
                    {/* Toggle Buttons */}
                    <div className="flex items-center gap-2 mb-6 p-1 bg-white/5 rounded-full w-fit">
                        <button
                            onClick={() => setCalcTab('cashflow')}
                            className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${calcTab === 'cashflow' ? 'bg-brand-primary text-brand-darkest' : 'text-slate-400 hover:text-white'}`}
                        >
                            Cash Flow
                        </button>
                        <button
                            onClick={() => setCalcTab('bundles')}
                            className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${calcTab === 'bundles' ? 'bg-brand-accent text-white' : 'text-slate-400 hover:text-white'}`}
                        >
                            Bundles
                        </button>
                    </div>

                    {/* CONTENT */}
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {calcTab === 'cashflow' && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <FloatingInput label="Daily Ad Spend" value={params.dailyAdSpend} onChange={(v) => setParams(p => ({ ...p, dailyAdSpend: v }))} icon="$" />
                                <FloatingInput label="Payment Delay (Days)" value={params.paymentDelay} onChange={(v) => setParams(p => ({ ...p, paymentDelay: v }))} icon="📅" />
                                <FloatingInput label="Tax Rate (%)" value={params.taxRate * 100} onChange={(v) => setParams(p => ({ ...p, taxRate: v / 100 }))} icon="%" />

                                <div className="col-span-full h-px bg-white/10 my-2"></div>

                                <StatBox label="Capital Req." value={formatMoney(results.cashFlow.maxCapitalRequired)} color="text-rose-400" />
                                <StatBox label="Break-Even Day" value={results.cashFlow.breakEvenDay ? `Day ${results.cashFlow.breakEvenDay}` : '—'} color="text-emerald-400" />
                                <StatBox label="Daily Net Profit" value={formatMoney(results.cashFlow.dailyNetProfit)} color="text-brand-lightest" glow />
                            </div>
                        )}

                        {calcTab === 'bundles' && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
                                {/* Bundle 1 */}
                                <BundleCard
                                    title="1 Unit"
                                    price={results.sellingPrice}
                                    profit={results.netProfitPerOrder}
                                    formatMoney={formatMoney}
                                    quantity={1}
                                />
                                {/* Bundle 2 */}
                                <BundleCard
                                    title="2 Units"
                                    price={bundles.bundle2.price}
                                    profit={bundles.bundle2.profit}
                                    baseProfit={results.netProfitPerOrder}
                                    quantity={2}
                                    discount={bundleDiscounts.discount2}
                                    setDiscount={(v) => setBundleDiscounts(d => ({ ...d, discount2: v }))}
                                    formatMoney={formatMoney}
                                    isBestValue
                                />
                                {/* Bundle 3 */}
                                <BundleCard
                                    title="3 Units"
                                    price={bundles.bundle3.price}
                                    profit={bundles.bundle3.profit}
                                    baseProfit={results.netProfitPerOrder}
                                    quantity={3}
                                    discount={bundleDiscounts.discount3}
                                    setDiscount={(v) => setBundleDiscounts(d => ({ ...d, discount3: v }))}
                                    formatMoney={formatMoney}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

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

function FloatingInput({ label, value, onChange, icon }: { label: string; value: number; onChange: (v: number) => void; icon?: string }) {
    return (
        <div className="relative bg-white/5 rounded-2xl border border-white/5 p-4 hover:border-white/10 transition-all group focus-within:border-brand-primary/50 focus-within:bg-white/10">
            <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1 block group-focus-within:text-brand-primary transition-colors">{label}</label>
            <div className="flex items-center gap-2">
                {icon && <span className="text-slate-500 font-bold">{icon}</span>}
                <input
                    type="number"
                    value={value || ''}
                    onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full bg-transparent text-xl font-mono font-bold text-white outline-none placeholder-white/10"
                />
            </div>
        </div>
    );
}

function GlassSlider({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
    const percentage = ((value - min) / (max - min)) * 100;
    return (
        <div className="group">
            <div className="flex justify-between items-center mb-3">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">{label}</label>
                <div className="bg-brand-primary/20 px-2 py-1 rounded text-xs font-mono font-bold text-brand-lightest border border-brand-primary/30">
                    {(value * (unit === '%' ? 100 : 1)).toFixed(0)}{unit}
                </div>
            </div>
            <div className="relative w-full h-6 flex items-center">
                {/* Track */}
                <div className="absolute w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-teal-600 to-emerald-400"
                        style={{ width: `${percentage}%` }}
                    />
                </div>
                {/* Thumb (Standard HTML range mostly for interaction, custom styling is hard cross-browser without complex CSS, using simple accent here) */}
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => onChange(parseFloat(e.target.value))}
                    className="absolute w-full h-full opacity-0 cursor-pointer z-10"
                />
                {/* Visual Thumb Indicator (Optional visual flair) */}
                <div
                    className="w-4 h-4 bg-white rounded-full shadow-lg pointer-events-none absolute transition-all duration-75"
                    style={{ left: `calc(${percentage}% - 8px)` }}
                />
            </div>
        </div>
    );
}

function PriceDnaBar({ segments, total, formatMoney }: { segments: { label: string; value: number; color: string; glow?: boolean }[], total: number; formatMoney: (v: number) => string }) {
    if (total === 0) return <div className="h-4 bg-white/5 rounded-full w-full animate-pulse" />;

    return (
        <div className="w-full h-8 flex rounded-full overflow-hidden relative ring-1 ring-white/10">
            {segments.map((seg, i) => {
                const width = (seg.value / total) * 100;
                if (width <= 0) return null;
                return (
                    <div
                        key={i}
                        className={`h-full ${seg.color} relative group transition-all duration-500 hover:brightness-110 ${seg.glow ? 'shadow-[0_0_15px_currentColor] z-10' : ''}`}
                        style={{ width: `${width}%` }}
                    >
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 px-3 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
                            <p className="text-[10px] text-slate-400 uppercase font-bold">{seg.label}</p>
                            <p className="text-sm font-bold text-white">{formatMoney(seg.value)} ({width.toFixed(1)}%)</p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function StatBox({ label, value, color, glow }: { label: string; value: string; color: string; glow?: boolean }) {
    return (
        <div className={`bg-white/5 rounded-2xl border border-white/5 p-4 text-center ${glow ? 'shadow-[0_0_20px_rgba(16,185,129,0.1)] border-emerald-500/20' : ''}`}>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-xl font-bold ${color}`}>{value}</p>
        </div>
    );
}

function BundleCard({ title, price, profit, baseProfit, quantity, discount, setDiscount, formatMoney, isBestValue }:
    { title: string; price: number; profit: number; baseProfit?: number; quantity?: number; discount?: number; setDiscount?: (v: number) => void; formatMoney: (v: number) => string; isBestValue?: boolean }) {

    // Calculate extra profit compared to selling 1 unit * quantity
    const profitUplift = baseProfit ? profit - baseProfit : 0;

    return (
        <div className={`relative flex flex-col items-center justify-center p-6 rounded-3xl border transition-all h-full
            ${isBestValue
                ? 'bg-gradient-to-b from-brand-primary/10 to-brand-primary/5 border-brand-primary/40 shadow-[0_0_30px_rgba(16,185,129,0.15)] ring-1 ring-brand-primary/20'
                : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}>

            {isBestValue && (
                <div className="absolute top-0 -translate-y-1/2 bg-brand-primary text-brand-darkest text-[10px] uppercase font-bold px-3 py-1 rounded-full shadow-lg shadow-brand-primary/40 flex items-center gap-1">
                    <TrendingUp size={12} strokeWidth={3} /> Best Strategy
                </div>
            )}

            {/* Title */}
            <div className="flex items-center gap-2 mb-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                    ${isBestValue ? 'bg-brand-primary text-brand-darkest' : 'bg-white/10 text-white'}`}>
                    {quantity || 1}x
                </div>
                <h4 className="text-xs text-slate-400 uppercase font-bold tracking-widest">{title}</h4>
            </div>

            {/* Price */}
            <div className="text-center mb-6">
                <div className="text-3xl font-bold text-white mb-1 tracking-tight">{formatMoney(price)}</div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">Total Revenue</div>
            </div>

            {/* Profit Display (The Core) */}
            <div className={`w-full p-3 rounded-2xl mb-4 border flex flex-col items-center justify-center relative overflow-hidden
                ${profit >= 0 ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                {/* Glow behind */}
                {profit > 0 && <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full opacity-50" />}

                <div className="relative z-10 text-center">
                    <p className={`text-[10px] uppercase font-bold mb-0.5 ${profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>Net Profit</p>
                    <p className={`text-xl font-bold ${profit >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{formatMoney(profit)}</p>
                </div>
            </div>

            {/* Comparison Logic */}
            {quantity && quantity > 1 && profitUplift > 0 && (
                <div className="flex items-center gap-1.5 mb-4 text-emerald-400 animate-pulse">
                    <TrendingUp size={12} />
                    <span className="text-xs font-bold">+{formatMoney(profitUplift)} vs 1 Unit</span>
                </div>
            )}

            {/* Slider */}
            {setDiscount && (
                <div className="w-full mt-auto pt-4 border-t border-white/5 group">
                    <div className="flex justify-between text-[10px] text-slate-500 mb-2 uppercase font-bold group-hover:text-brand-primary transition-colors">
                        <span>Discount Offer</span>
                        <span className="bg-white/10 px-1.5 py-0.5 rounded text-white">{discount}%</span>
                    </div>
                    <input
                        type="range" min={0} max={50} value={discount}
                        onChange={e => setDiscount(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-800 rounded-full appearance-none cursor-pointer accent-brand-primary"
                    />
                </div>
            )}
        </div>
    );
}
