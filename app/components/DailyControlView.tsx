'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
    CheckCircle, XCircle, Scale, Plus, Package, Trash2,
    ArrowRight, TrendingUp, DollarSign, Activity, Calendar
} from 'lucide-react';

// --- TYPES ---
interface DailyConfig {
    sellingPrice: number;
    productCost: number;
    operativeCost: number;
    productName: string;
}

interface DailyInputs {
    grossSales: number;
    dispatchedSales: number;
    adSpend: number;
    date: string; // Allow manual date entry
}

type DayTag = 'testeo' | 'escalado' | 'estable' | null;

interface DailyRecord {
    id: string;
    date: string;
    fullDate: string;
    productId: string;
    productName: string;
    inputs: Omit<DailyInputs, 'date'>;
    profit: number;
    status: 'profitable' | 'loss' | 'breakeven';
    tag?: DayTag;
    note?: string;
    realCPA: number;
    dispatchRate: number;
}

interface SavedProduct {
    id: string;
    name: string;
    sellingPrice: number;
    productCost: number;
    shippingCost: number;
}

const DEFAULT_CONFIG: DailyConfig = {
    sellingPrice: 0,
    productCost: 0,
    operativeCost: 0,
    productName: 'Sin producto'
};

export function DailyControlView() {
    // --- STATE ---
    const [config, setConfig] = useState<DailyConfig>(DEFAULT_CONFIG);
    const [inputs, setInputs] = useState<DailyInputs>({
        grossSales: 0,
        dispatchedSales: 0,
        adSpend: 0,
        date: new Date().toISOString().split('T')[0]
    });
    const [history, setHistory] = useState<DailyRecord[]>([]);
    const [products, setProducts] = useState<SavedProduct[]>([]);
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
    const [selectedTag, setSelectedTag] = useState<DayTag>(null);
    const [note, setNote] = useState('');
    const [viewMode, setViewMode] = useState<'input' | 'history'>('input');
    const [showSimulator, setShowSimulator] = useState(false);

    // Simulator State
    const [scaleCapital, setScaleCapital] = useState(500);
    const [paymentDays, setPaymentDays] = useState(5);

    // --- DATA LOADING ---
    useEffect(() => {
        const loadProducts = () => {
            const saved = localStorage.getItem('calc_history');
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const productList: SavedProduct[] = parsed.map((scenario: any) => {
                        const shippingBase = scenario.data?.params?.shippingCost || 0;
                        const deliveryRate = scenario.data?.params?.deliveryRate || 0.70;
                        const adjustedShipping = deliveryRate > 0 ? shippingBase / deliveryRate : shippingBase;
                        return {
                            id: scenario.id,
                            name: scenario.name,
                            sellingPrice: scenario.data?.results?.sellingPrice || 0,
                            productCost: scenario.data?.params?.productCost || 0,
                            shippingCost: adjustedShipping
                        };
                    });
                    setProducts(productList);
                } catch (e) {
                    console.error('Error loading products', e);
                }
            }
        };
        loadProducts();
        window.addEventListener('storage', loadProducts);
        return () => window.removeEventListener('storage', loadProducts);
    }, []);

    useEffect(() => {
        const saved = localStorage.getItem('daily_control_history');
        if (saved) {
            try {
                setHistory(JSON.parse(saved));
            } catch (e) {
                console.error('Error loading daily history', e);
            }
        }
    }, []);

    useEffect(() => {
        if (history.length > 0) {
            localStorage.setItem('daily_control_history', JSON.stringify(history));
        }
    }, [history]);

    // --- LOGIC ---
    const handleSelectProduct = (product: SavedProduct) => {
        setSelectedProductId(product.id);
        setConfig({
            sellingPrice: product.sellingPrice,
            productCost: product.productCost,
            operativeCost: product.shippingCost,
            productName: product.name
        });
    };

    const breakEvenCPA = useMemo(() => {
        return config.sellingPrice - config.productCost - config.operativeCost;
    }, [config]);

    const results = useMemo(() => {
        const { grossSales, dispatchedSales, adSpend } = inputs;
        const dispatchRate = grossSales > 0 ? (dispatchedSales / grossSales) * 100 : 0;
        const realCPA = dispatchedSales > 0 ? adSpend / dispatchedSales : Infinity;
        const unitProfit = breakEvenCPA - realCPA;
        const totalProfit = dispatchedSales > 0 ? unitProfit * dispatchedSales : -adSpend;

        let status: 'profitable' | 'loss' | 'breakeven' = 'loss';
        if (totalProfit > 1) status = 'profitable';
        else if (totalProfit >= -1 && totalProfit <= 1) status = 'breakeven';

        return { dispatchRate, realCPA, unitProfit, totalProfit, status };
    }, [inputs, breakEvenCPA]);

    const formatMoney = (n: number) => {
        if (!isFinite(n)) return '∞';
        return '$ ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const saveToHistory = () => {
        if (!selectedProductId) return;

        const newRecord: DailyRecord = {
            id: Date.now().toString(),
            date: new Date(inputs.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
            fullDate: inputs.date,
            productId: selectedProductId,
            productName: config.productName,
            inputs: {
                grossSales: inputs.grossSales,
                dispatchedSales: inputs.dispatchedSales,
                adSpend: inputs.adSpend
            },
            profit: results.totalProfit,
            status: results.status,
            tag: selectedTag,
            note: note.trim() || undefined,
            realCPA: results.realCPA,
            dispatchRate: results.dispatchRate
        };
        setHistory([newRecord, ...history].slice(0, 50));
        setInputs(prev => ({ ...prev, grossSales: 0, dispatchedSales: 0, adSpend: 0 }));
        setSelectedTag(null);
        setNote('');
    };

    const deleteRecord = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Eliminar registro?')) {
            setHistory(history.filter(r => r.id !== id));
        }
    };

    // Filtered History for this product
    const filteredHistory = useMemo(() => {
        if (!selectedProductId) return [];
        return history.filter(r => r.productId === selectedProductId);
    }, [history, selectedProductId]);

    // Scale Simulator Logic
    const scaleProjections = useMemo(() => {
        // Calculate average CPA from history
        const totalAdSpend = filteredHistory.reduce((acc, r) => acc + r.inputs.adSpend, 0);
        const totalSales = filteredHistory.reduce((acc, r) => acc + r.inputs.dispatchedSales, 0);
        const avgCPA = totalSales > 0 ? totalAdSpend / totalSales : 6;

        const marginPerSale = breakEvenCPA - avgCPA;
        const maxDailySpend = paymentDays > 0 ? scaleCapital / paymentDays : scaleCapital;

        const levels = [25, 50, 100, 150, 200, 300, 500].filter(spend => spend <= maxDailySpend * 1.5);

        return levels.map(dailySpend => {
            const estimatedSales = avgCPA > 0 ? Math.floor(dailySpend / avgCPA) : 0;
            const dailyProfit = estimatedSales * marginPerSale;
            const capitalNeeded = dailySpend * paymentDays;
            const isAffordable = capitalNeeded <= scaleCapital;

            return {
                dailySpend,
                estimatedSales,
                dailyProfit,
                monthlyProfit: dailyProfit * 30,
                capitalNeeded,
                isAffordable
            };
        });
    }, [filteredHistory, breakEvenCPA, scaleCapital, paymentDays]);


    // --- RENDER ---
    return (
        <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500">

            {/* 1. Header & Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <span className="p-2 bg-brand-primary/20 rounded-lg text-brand-light"><Scale size={20} /></span>
                        Financial Command
                    </h1>
                    <p className="text-slate-500 text-sm pl-11">Daily Profit & Loss Ledger</p>
                </div>

                <div className="flex items-center gap-2 bg-black/40 p-1 rounded-xl border border-white/10">
                    <button
                        onClick={() => setViewMode('input')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${viewMode === 'input' ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'text-slate-500 hover:text-white'}`}
                    >
                        New Entry
                    </button>
                    <button
                        onClick={() => setViewMode('history')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${viewMode === 'history' ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'text-slate-500 hover:text-white'}`}
                    >
                        Ledger History
                    </button>
                </div>
            </div>

            {/* 2. Asset Selector */}
            <div className="bg-brand-darkest/40 border border-white/5 rounded-2xl p-1 overflow-hidden">
                {selectedProductId ? (
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                {config.productName.charAt(0)}
                            </div>
                            <div>
                                <h2 className="text-white font-bold">{config.productName}</h2>
                                <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-0.5">
                                    <span>ID: {selectedProductId.slice(0, 6)}</span>
                                    <span className="text-slate-600">|</span>
                                    <span>Break-Even: <span className="text-orange-400">{formatMoney(breakEvenCPA)}</span></span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setSelectedProductId(null)}
                            className="text-xs text-slate-500 hover:text-white underline decoration-slate-700 underline-offset-4"
                        >
                            Change Asset
                        </button>
                    </div>
                ) : (
                    <div className="p-6 text-center">
                        <p className="text-slate-500 text-sm mb-4">Select an active asset to manage</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {products.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => handleSelectProduct(p)}
                                    className="px-4 py-2 bg-white/5 hover:bg-brand-primary/20 border border-white/10 hover:border-brand-primary/50 rounded-lg text-xs text-slate-300 hover:text-white transition-all"
                                >
                                    {p.name}
                                </button>
                            ))}
                            {products.length === 0 && <span className="text-xs text-slate-600">No products found. Use Calculator first.</span>}
                        </div>
                    </div>
                )}
            </div>

            {/* 3. MAIN CONTENT: Input vs History */}
            {selectedProductId && viewMode === 'input' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">

                    {/* INPUT FORM */}
                    <div className="lg:col-span-7 flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Gross Sales */}
                            <div className="bg-brand-darkest/60 border border-white/10 p-5 rounded-2xl group hover:border-brand-primary/30 transition-colors">
                                <label className="text-[10px] uppercase text-slate-300 font-bold mb-2 block tracking-wider">Gross Sales</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={inputs.grossSales || ''}
                                        onChange={e => setInputs({ ...inputs, grossSales: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-transparent text-3xl font-mono font-bold text-white outline-none placeholder-white/20"
                                        placeholder="0"
                                    />
                                    <span className="text-xs text-slate-600 absolute right-0 top-1/2 -translate-y-1/2">Units</span>
                                </div>
                            </div>

                            {/* Dispatched */}
                            <div className="bg-brand-darkest/60 border border-white/10 p-5 rounded-2xl group hover:border-brand-primary/30 transition-colors">
                                <label className="text-[10px] uppercase text-slate-300 font-bold mb-2 block tracking-wider">Dispatched</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={inputs.dispatchedSales || ''}
                                        onChange={e => setInputs({ ...inputs, dispatchedSales: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-transparent text-3xl font-mono font-bold text-white outline-none placeholder-white/20"
                                        placeholder="0"
                                    />
                                    <span className="text-xs text-slate-600 absolute right-0 top-1/2 -translate-y-1/2">Units</span>
                                </div>
                            </div>

                            {/* Ad Spend */}
                            <div className="bg-brand-darkest/60 border border-white/10 p-5 rounded-2xl group hover:border-brand-primary/30 transition-colors">
                                <label className="text-[10px] uppercase text-slate-300 font-bold mb-2 block tracking-wider">Ad Spend</label>
                                <div className="relative">
                                    <span className="absolute left-0 top-1 text-slate-600 text-lg">$</span>
                                    <input
                                        type="number"
                                        value={inputs.adSpend || ''}
                                        onChange={e => setInputs({ ...inputs, adSpend: parseFloat(e.target.value) || 0 })}
                                        className="w-full bg-transparent text-3xl font-mono font-bold text-white outline-none placeholder-white/20 pl-4"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Date & Tags Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-brand-darkest/40 border border-white/5 rounded-xl p-3 flex items-center gap-3">
                                <Calendar size={16} className="text-slate-500" />
                                <input
                                    type="date"
                                    value={inputs.date}
                                    onChange={e => setInputs({ ...inputs, date: e.target.value })}
                                    className="bg-transparent text-sm text-slate-300 outline-none flex-1 font-mono"
                                />
                            </div>
                            <div className="bg-brand-darkest/40 border border-white/5 rounded-xl p-3 flex gap-1">
                                {['testeo', 'escalado', 'estable'].map(t => (
                                    <button
                                        key={t}
                                        onClick={() => setSelectedTag(selectedTag === t ? null : t as DayTag)}
                                        className={`flex-1 text-[10px] uppercase font-bold rounded py-1 transition-all ${selectedTag === t ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'bg-white/5 text-slate-400 hover:text-white border border-transparent hover:border-white/10'}`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <input
                            type="text"
                            placeholder="Optional note..."
                            value={note}
                            onChange={e => setNote(e.target.value)}
                            className="w-full bg-brand-darkest/60 border border-white/10 rounded-xl p-4 text-sm text-white placeholder-slate-500 outline-none focus:border-brand-primary/50 transition-colors"
                        />

                        <button
                            onClick={saveToHistory}
                            disabled={inputs.dispatchedSales === 0 && inputs.adSpend === 0}
                            className="w-full py-4 bg-white text-black font-bold uppercase tracking-widest rounded-xl hover:bg-brand-lightest transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                        >
                            Commit Entry
                        </button>
                    </div>

                    {/* RESULTS PANEL */}
                    <div className="lg:col-span-5 flex flex-col gap-6">
                        {/* Live Profit Card */}
                        <div className={`relative rounded-3xl p-1 overflow-hidden transition-all duration-700 ${results.status === 'profitable' ? 'bg-gradient-to-b from-emerald-500/30 to-emerald-500/5' : results.status === 'loss' ? 'bg-gradient-to-b from-rose-500/30 to-rose-500/5' : 'bg-gradient-to-b from-amber-500/30 to-amber-500/5'}`}>
                            <div className="bg-[#0f1115] rounded-[22px] p-6 h-full relative z-10">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Estimated Profit</h3>
                                <div className={`text-5xl font-bold font-mono tracking-tighter mb-6 ${results.totalProfit >= 0 ? 'text-white' : 'text-rose-400'}`}>
                                    {formatMoney(results.totalProfit)}
                                </div>

                                <div className="space-y-4">
                                    {/* CPA Meter */}
                                    <div>
                                        <div className="flex justify-between text-[10px] uppercase font-bold text-slate-400 mb-2">
                                            <span>Start</span>
                                            <span>Break-Even: {formatMoney(breakEvenCPA)}</span>
                                        </div>
                                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden relative">
                                            <div
                                                className={`absolute top-0 bottom-0 left-0 transition-all duration-500 ${results.realCPA > breakEvenCPA ? 'bg-rose-500' : 'bg-emerald-500'}`}
                                                style={{ width: `${Math.min((results.realCPA / (breakEvenCPA * 1.5)) * 100, 100)}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between mt-2">
                                            <div>
                                                <span className="text-[10px] text-slate-500 uppercase block">Real CPA</span>
                                                <span className="text-sm font-mono font-bold text-white">{formatMoney(results.realCPA)}</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-[10px] text-slate-500 uppercase block">Dispatch %</span>
                                                <span className={`text-sm font-mono font-bold ${results.dispatchRate < 80 ? 'text-amber-400' : 'text-emerald-400'}`}>
                                                    {results.dispatchRate.toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Simulator Toggle */}
                        <button
                            onClick={() => setShowSimulator(!showSimulator)}
                            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all text-xs font-bold uppercase"
                        >
                            <Activity size={16} />
                            {showSimulator ? 'Hide Simulator' : 'Show Scale Simulator'}
                        </button>
                    </div>
                </div>
            )}

            {/* 4. HISTORY VIEW */}
            {selectedProductId && viewMode === 'history' && (
                <div className="flex-1 bg-black/40 border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                        <h3 className="text-sm font-bold text-white">Ledger History</h3>
                        <span className="text-xs text-slate-500">{filteredHistory.length} records</span>
                    </div>
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-white/5 text-[10px] uppercase text-slate-500 font-bold sticky top-0 backdrop-blur-md">
                                <tr>
                                    <th className="p-3">Date</th>
                                    <th className="p-3 text-right">Sales</th>
                                    <th className="p-3 text-right">Spend</th>
                                    <th className="p-3 text-right">Profit</th>
                                    <th className="p-3 text-right">CPA</th>
                                    <th className="p-3 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredHistory.map(r => (
                                    <tr key={r.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="p-3">
                                            <div className="text-xs text-slate-300 font-mono">{r.date}</div>
                                            {r.tag && <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-slate-400 uppercase">{r.tag}</span>}
                                        </td>
                                        <td className="p-3 text-right text-xs font-mono text-slate-400">{r.inputs.dispatchedSales} / {r.inputs.grossSales}</td>
                                        <td className="p-3 text-right text-xs font-mono text-slate-400">{formatMoney(r.inputs.adSpend)}</td>
                                        <td className={`p-3 text-right text-xs font-bold font-mono ${r.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {formatMoney(r.profit)}
                                        </td>
                                        <td className="p-3 text-right text-xs font-mono text-slate-400">{formatMoney(r.realCPA)}</td>
                                        <td className="p-3 text-center">
                                            <button
                                                onClick={(e) => deleteRecord(r.id, e)}
                                                className="p-1.5 bg-rose-500/10 text-rose-500 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500/20"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredHistory.length === 0 && (
                            <div className="p-8 text-center text-slate-600 text-sm">No history records found for this asset.</div>
                        )}
                    </div>
                </div>
            )}

            {/* 5. SIMULATOR PANEL (Conditional) */}
            {showSimulator && selectedProductId && (
                <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-500/20 rounded-2xl p-6 animate-in slide-in-from-bottom-10 fade-in">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-indigo-300 font-bold flex items-center gap-2">
                            <TrendingUp size={18} /> Scale Simulator
                        </h3>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 text-xs text-slate-400">
                                Capital:
                                <input
                                    type="number"
                                    value={scaleCapital}
                                    onChange={e => setScaleCapital(parseFloat(e.target.value) || 0)}
                                    className="w-16 bg-black/40 border border-white/10 rounded px-2 py-1 text-white font-mono"
                                />
                            </label>
                            <label className="flex items-center gap-2 text-xs text-slate-400">
                                Payment Days:
                                <input
                                    type="number"
                                    value={paymentDays}
                                    onChange={e => setPaymentDays(parseFloat(e.target.value) || 0)}
                                    className="w-12 bg-black/40 border border-white/10 rounded px-2 py-1 text-white font-mono"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                        {scaleProjections.map((proj, i) => (
                            <div key={i} className={`p-3 rounded-xl border ${proj.isAffordable ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-slate-800/50 border-white/5 opacity-50'}`}>
                                <div className="text-[10px] uppercase text-slate-500 mb-1">Spend/Day</div>
                                <div className="text-lg font-bold text-white font-mono mb-2">{formatMoney(proj.dailySpend)}</div>

                                <div className="text-[9px] text-slate-400 flex justify-between mb-1">
                                    <span>Profit/Mo</span>
                                    <span className={proj.monthlyProfit > 0 ? 'text-emerald-400' : 'text-rose-400'}>{formatMoney(proj.monthlyProfit)}</span>
                                </div>
                                <div className="text-[9px] text-slate-400 flex justify-between">
                                    <span>Cap. Req</span>
                                    <span className={proj.isAffordable ? 'text-indigo-300' : 'text-rose-400'}>{formatMoney(proj.capitalNeeded)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
