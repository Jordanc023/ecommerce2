'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { CheckCircle, XCircle, Scale, Plus, Package, Trash2 } from 'lucide-react';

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
}

type DayTag = 'testeo' | 'escalado' | 'estable' | null;

interface DailyRecord {
    id: string;
    date: string;
    fullDate: string; // ISO date for filtering
    productId: string;
    productName: string;
    inputs: DailyInputs;
    profit: number;
    status: 'profitable' | 'loss' | 'breakeven';
    tag?: DayTag;
    note?: string;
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
    const [config, setConfig] = useState<DailyConfig>(DEFAULT_CONFIG);
    const [inputs, setInputs] = useState<DailyInputs>({
        grossSales: 0,
        dispatchedSales: 0,
        adSpend: 0
    });
    const [history, setHistory] = useState<DailyRecord[]>([]);
    const [products, setProducts] = useState<SavedProduct[]>([]);
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
    const [showSimulator, setShowSimulator] = useState(false);
    const [scaleCapital, setScaleCapital] = useState(500); // Capital disponible
    const [paymentDays, setPaymentDays] = useState(5); // Días para cobrar
    const [selectedTag, setSelectedTag] = useState<DayTag>(null); // Etiqueta del día
    const [note, setNote] = useState(''); // Nota del día

    // Cargar productos del historial de la calculadora
    useEffect(() => {
        const loadProducts = () => {
            const saved = localStorage.getItem('calc_history');
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    const productList: SavedProduct[] = parsed.map((scenario: any) => {
                        const shippingBase = scenario.data?.params?.shippingCost || 0;
                        const deliveryRate = scenario.data?.params?.deliveryRate || 0.70;
                        // Calcular ENVÍO BLINDADO (ajustado por devoluciones)
                        const adjustedShipping = deliveryRate > 0 ? shippingBase / deliveryRate : shippingBase;

                        return {
                            id: scenario.id,
                            name: scenario.name,
                            sellingPrice: scenario.data?.results?.sellingPrice || 0,
                            productCost: scenario.data?.params?.productCost || 0,
                            shippingCost: adjustedShipping // Usar envío blindado, no el base
                        };
                    });
                    setProducts(productList);
                } catch (e) {
                    console.error('Error loading products', e);
                }
            }
        };
        loadProducts();
        // Escuchar cambios en localStorage
        window.addEventListener('storage', loadProducts);
        return () => window.removeEventListener('storage', loadProducts);
    }, []);

    // Cargar historial diario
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

    // Guardar historial diario
    useEffect(() => {
        if (history.length > 0) {
            localStorage.setItem('daily_control_history', JSON.stringify(history));
        }
    }, [history]);

    // Seleccionar producto
    const handleSelectProduct = (product: SavedProduct) => {
        setSelectedProductId(product.id);
        setConfig({
            sellingPrice: product.sellingPrice,
            productCost: product.productCost,
            operativeCost: product.shippingCost, // Envío como costo operativo
            productName: product.name
        });
    };

    // CPA Break-Even
    const breakEvenCPA = useMemo(() => {
        return config.sellingPrice - config.productCost - config.operativeCost;
    }, [config]);

    // Cálculos principales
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

    // Sistema de Alertas de CPA
    const cpaAlert = useMemo(() => {
        if (!isFinite(results.realCPA) || breakEvenCPA <= 0) {
            return { level: 'none', percentage: 0, message: '', color: 'slate' };
        }

        const percentage = (results.realCPA / breakEvenCPA) * 100;

        if (percentage < 60) {
            return {
                level: 'safe',
                percentage,
                message: '¡Excelente! Tu CPA está muy por debajo del límite.',
                color: 'emerald',
                emoji: '🟢'
            };
        } else if (percentage < 90) {
            return {
                level: 'warning',
                percentage,
                message: 'Precaución: Tu CPA se acerca al límite. Monitorea tus ads.',
                color: 'amber',
                emoji: '🟡'
            };
        } else if (percentage < 100) {
            return {
                level: 'danger',
                percentage,
                message: '⚠️ ALERTA: Tu CPA está muy cerca del límite. Optimiza urgente.',
                color: 'orange',
                emoji: '🟠'
            };
        } else {
            return {
                level: 'critical',
                percentage,
                message: '🚨 CRÍTICO: Tu CPA supera el límite. Estás perdiendo dinero.',
                color: 'rose',
                emoji: '🔴'
            };
        }
    }, [results.realCPA, breakEvenCPA]);

    const formatMoney = (n: number) => {
        if (!isFinite(n)) return '∞';
        return '$ ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const saveToHistory = () => {
        if (!selectedProductId) return;

        const now = new Date();
        const newRecord: DailyRecord = {
            id: Date.now().toString(),
            date: now.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
            fullDate: now.toISOString().split('T')[0], // YYYY-MM-DD
            productId: selectedProductId,
            productName: config.productName,
            inputs: { ...inputs },
            profit: results.totalProfit,
            status: results.status,
            tag: selectedTag,
            note: note.trim() || undefined
        };
        setHistory([newRecord, ...history].slice(0, 30)); // Últimos 30 registros
        setInputs({ grossSales: 0, dispatchedSales: 0, adSpend: 0 });
        setSelectedTag(null); // Reset tag
        setNote(''); // Reset note
    };

    const deleteRecord = (id: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Evitar seleccionar el producto si fuera el caso
        if (confirm('¿Estás seguro de eliminar este registro?')) {
            const newHistory = history.filter(r => r.id !== id);
            setHistory(newHistory);
        }
    };

    // Historial filtrado por producto seleccionado
    const filteredHistory = useMemo(() => {
        if (!selectedProductId) return history;
        return history.filter(r => r.productId === selectedProductId);
    }, [history, selectedProductId]);

    // Totales del producto seleccionado
    const productTotals = useMemo(() => {
        const records = filteredHistory;
        const totalProfit = records.reduce((acc, r) => acc + r.profit, 0);
        const totalSales = records.reduce((acc, r) => acc + r.inputs.dispatchedSales, 0);
        const totalAdSpend = records.reduce((acc, r) => acc + r.inputs.adSpend, 0);
        const days = records.length;
        return { totalProfit, totalSales, totalAdSpend, days };
    }, [filteredHistory]);

    // Análisis de Tendencia
    const trendAnalysis = useMemo(() => {
        if (filteredHistory.length < 2) {
            return { trend: 'neutral', trendValue: 0, avgProfit: 0, avgCPA: 0, bestDay: null, worstDay: null };
        }

        const last7 = filteredHistory.slice(0, 7);
        const profits = last7.map(r => r.profit);
        const avgProfit = profits.reduce((a, b) => a + b, 0) / profits.length;

        // Calcular tendencia (últimos 3 días vs primeros 3 días)
        const recent = profits.slice(0, Math.min(3, profits.length));
        const older = profits.slice(-Math.min(3, profits.length));
        const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
        const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
        const trendValue = olderAvg !== 0 ? ((recentAvg - olderAvg) / Math.abs(olderAvg)) * 100 : 0;

        let trend: 'up' | 'down' | 'neutral' = 'neutral';
        if (trendValue > 10) trend = 'up';
        else if (trendValue < -10) trend = 'down';

        // CPA promedio de los últimos días
        const totalAds = last7.reduce((a, r) => a + r.inputs.adSpend, 0);
        const totalSales = last7.reduce((a, r) => a + r.inputs.dispatchedSales, 0);
        const avgCPA = totalSales > 0 ? totalAds / totalSales : 0;

        // Mejor y peor día
        const sortedByProfit = [...last7].sort((a, b) => b.profit - a.profit);
        const bestDay = sortedByProfit[0] || null;
        const worstDay = sortedByProfit[sortedByProfit.length - 1] || null;

        return { trend, trendValue, avgProfit, avgCPA, bestDay, worstDay, profits };
    }, [filteredHistory]);

    // Simulador de Escala - Calcula proyecciones
    const scaleProjections = useMemo(() => {
        // CPA promedio del historial
        const avgCPA = productTotals.totalSales > 0
            ? productTotals.totalAdSpend / productTotals.totalSales
            : 6; // Default CPA si no hay historial

        // Margen por venta = CPA Break-Even - CPA Promedio
        // Si no hay historial, usar el 70% del breakEvenCPA como margen estimado
        const marginPerSale = productTotals.totalSales > 0
            ? breakEvenCPA - avgCPA
            : breakEvenCPA * 0.7;

        // Capital máximo por día = Capital / días de pago
        const maxDailySpend = paymentDays > 0 ? scaleCapital / paymentDays : scaleCapital;

        // Generar niveles de escala
        const levels = [25, 50, 100, 150, 200, 300, 500].filter(spend => spend <= maxDailySpend * 1.5);

        return levels.map(dailySpend => {
            const estimatedSales = avgCPA > 0 ? Math.floor(dailySpend / avgCPA) : 0;
            const dailyProfit = estimatedSales * marginPerSale;
            const capitalNeeded = dailySpend * paymentDays;
            const weeklyProfit = dailyProfit * 7;
            const monthlyProfit = dailyProfit * 30;
            const isAffordable = capitalNeeded <= scaleCapital;

            return {
                dailySpend,
                estimatedSales,
                dailyProfit,
                weeklyProfit,
                monthlyProfit,
                capitalNeeded,
                isAffordable,
                avgCPA,
                marginPerSale
            };
        });
    }, [productTotals, scaleCapital, paymentDays, breakEvenCPA]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 animate-in fade-in duration-500">

            {/* LEFT COLUMN - ROI Controller (3 cols) */}
            <div className="lg:col-span-3 space-y-5">
                {/* Header Card */}
                <div className="bg-gradient-to-r from-[#0f172a] via-[#1e293b]/80 to-[#0f172a] rounded-3xl border border-white/5 p-6 relative overflow-hidden">
                    {/* Decorative glow */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-3xl" />

                    <div className="relative z-10">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-600 flex items-center justify-center">
                                        <span className="text-sm">📊</span>
                                    </div>
                                    <h1 className="text-xl font-bold text-white">
                                        Control <span className="bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">Diario</span>
                                    </h1>
                                </div>
                                <p className="text-slate-500 text-xs ml-10">ROI Controller • E-commerce Analytics</p>
                            </div>
                            {selectedProductId && (
                                <div className="text-right">
                                    <p className="text-[10px] text-slate-600 uppercase tracking-wider">CPA Límite</p>
                                    <p className="text-lg font-bold text-orange-400">{formatMoney(breakEvenCPA)}</p>
                                </div>
                            )}
                        </div>

                        {/* Product Selector Bar */}
                        {selectedProductId ? (
                            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-orange-500/20 border border-purple-500/30 flex items-center justify-center">
                                            <Package size={20} className="text-purple-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-white">{config.productName}</p>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                                    Precio: {formatMoney(config.sellingPrice)}
                                                </span>
                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                                    Costo: {formatMoney(config.productCost)}
                                                </span>
                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20">
                                                    Op: {formatMoney(config.operativeCost)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedProductId(null)}
                                        className="text-[10px] text-slate-500 hover:text-white transition-colors"
                                    >
                                        Cambiar
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-amber-500/10 backdrop-blur-sm rounded-2xl p-4 border border-amber-500/20 text-center">
                                <p className="text-amber-400 text-sm">👆 Selecciona un producto de la lista para comenzar</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Inputs Card */}
                <div className="bg-gradient-to-br from-[#0f172a] to-[#1e293b]/60 rounded-3xl border border-white/5 p-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-40 h-40 bg-orange-500/5 rounded-full blur-3xl" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-5">
                            <div className="w-6 h-6 rounded-lg bg-orange-500/20 flex items-center justify-center">
                                <span className="text-xs">📥</span>
                            </div>
                            <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Datos del Día</h3>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:border-orange-500/30 transition-colors group">
                                <label className="block text-[10px] text-slate-500 uppercase mb-2 group-hover:text-orange-400 transition-colors">Ventas Brutas</label>
                                <div className="flex items-end gap-1">
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={inputs.grossSales || ''}
                                        onChange={(e) => setInputs(i => ({ ...i, grossSales: parseInt(e.target.value) || 0 }))}
                                        placeholder="0"
                                        className="w-full bg-transparent text-3xl font-bold text-white outline-none placeholder-slate-700"
                                    />
                                    <span className="text-slate-600 text-sm mb-1">uds</span>
                                </div>
                            </div>
                            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:border-emerald-500/30 transition-colors group">
                                <label className="block text-[10px] text-slate-500 uppercase mb-2 group-hover:text-emerald-400 transition-colors">Despachadas</label>
                                <div className="flex items-end gap-1">
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={inputs.dispatchedSales || ''}
                                        onChange={(e) => setInputs(i => ({ ...i, dispatchedSales: parseInt(e.target.value) || 0 }))}
                                        placeholder="0"
                                        className="w-full bg-transparent text-3xl font-bold text-white outline-none placeholder-slate-700"
                                    />
                                    <span className="text-slate-600 text-sm mb-1">uds</span>
                                </div>
                            </div>
                            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:border-orange-500/30 transition-colors group">
                                <label className="block text-[10px] text-slate-500 uppercase mb-2 group-hover:text-orange-400 transition-colors">Gasto Ads</label>
                                <div className="flex items-end gap-1">
                                    <span className="text-slate-600 text-lg mb-0.5">$</span>
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={inputs.adSpend || ''}
                                        onChange={(e) => setInputs(i => ({ ...i, adSpend: parseFloat(e.target.value) || 0 }))}
                                        placeholder="0"
                                        className="w-full bg-transparent text-3xl font-bold text-white outline-none placeholder-slate-700"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Results Card */}
                <div className="bg-gradient-to-br from-[#0f172a] to-[#1e293b]/60 rounded-3xl border border-white/5 p-6 relative overflow-hidden">
                    {/* Status Hero - Large */}
                    <div className={`rounded-2xl p-6 mb-5 relative overflow-hidden ${results.status === 'profitable' ? 'bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-transparent border border-emerald-500/20'
                        : results.status === 'breakeven' ? 'bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent border border-amber-500/20'
                            : 'bg-gradient-to-r from-rose-500/20 via-rose-500/10 to-transparent border border-rose-500/20'
                        }`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${results.status === 'profitable' ? 'bg-emerald-500/20'
                                    : results.status === 'breakeven' ? 'bg-amber-500/20'
                                        : 'bg-rose-500/20'
                                    }`}>
                                    {results.status === 'profitable' && <CheckCircle size={28} className="text-emerald-400" />}
                                    {results.status === 'breakeven' && <Scale size={28} className="text-amber-400" />}
                                    {results.status === 'loss' && <XCircle size={28} className="text-rose-400" />}
                                </div>
                                <div>
                                    <p className={`text-sm font-bold uppercase tracking-wider ${results.status === 'profitable' ? 'text-emerald-400'
                                        : results.status === 'breakeven' ? 'text-amber-400'
                                            : 'text-rose-400'
                                        }`}>
                                        {results.status === 'profitable' ? 'Día Rentable' : results.status === 'breakeven' ? 'Punto de Equilibrio' : 'Día en Pérdida'}
                                    </p>
                                    <p className="text-slate-500 text-xs">Resultado neto del día</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-3xl font-bold text-white">{formatMoney(results.totalProfit)}</p>
                                <p className="text-[10px] text-slate-500">{inputs.dispatchedSales} ventas despachadas</p>
                            </div>
                        </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-4 gap-3 mb-5">
                        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 text-center border border-white/5">
                            <p className="text-[9px] text-slate-500 uppercase mb-1">CPA Real</p>
                            <p className={`text-lg font-bold ${results.realCPA <= breakEvenCPA ? 'text-emerald-400' : 'text-rose-400'}`}>{formatMoney(results.realCPA)}</p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 text-center border border-white/5">
                            <p className="text-[9px] text-slate-500 uppercase mb-1">Margen</p>
                            <p className={`text-lg font-bold ${results.unitProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{formatMoney(results.unitProfit)}</p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 text-center border border-white/5">
                            <p className="text-[9px] text-slate-500 uppercase mb-1">Ads</p>
                            <p className="text-lg font-bold text-white">{formatMoney(inputs.adSpend)}</p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 text-center border border-white/5">
                            <p className="text-[9px] text-slate-500 uppercase mb-1">Despacho</p>
                            <p className={`text-lg font-bold ${results.dispatchRate >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>{results.dispatchRate.toFixed(0)}%</p>
                        </div>
                    </div>

                    {/* CPA Alert - Professional Design */}
                    {cpaAlert.level !== 'none' && inputs.dispatchedSales > 0 && (
                        <div className="rounded-2xl p-4 mb-4 bg-gradient-to-r from-slate-900/80 via-slate-800/50 to-slate-900/80 border border-white/10 backdrop-blur-xl">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cpaAlert.color === 'emerald' ? 'bg-emerald-500/20' :
                                        cpaAlert.color === 'amber' ? 'bg-amber-500/20' :
                                            cpaAlert.color === 'orange' ? 'bg-orange-500/20' :
                                                'bg-rose-500/20'
                                        }`}>
                                        <span className="text-xl">{cpaAlert.emoji}</span>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Salud del CPA</p>
                                        <p className={`text-sm font-bold ${cpaAlert.color === 'emerald' ? 'text-emerald-400' :
                                            cpaAlert.color === 'amber' ? 'text-amber-400' :
                                                cpaAlert.color === 'orange' ? 'text-orange-400' :
                                                    'text-rose-400'
                                            }`}>
                                            {cpaAlert.level === 'safe' ? 'Óptimo' :
                                                cpaAlert.level === 'warning' ? 'Precaución' :
                                                    cpaAlert.level === 'danger' ? 'Peligro' : 'Crítico'}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-white">{cpaAlert.percentage.toFixed(0)}%</p>
                                    <p className="text-[9px] text-slate-500">del límite</p>
                                </div>
                            </div>

                            {/* Gauge Bar */}
                            <div className="relative mb-3">
                                <div className="flex gap-1 h-3">
                                    {/* Segmentos de la barra */}
                                    <div className={`flex-1 rounded-l-full ${cpaAlert.percentage >= 0 ? 'bg-emerald-500' : 'bg-slate-700'}`} />
                                    <div className={`flex-1 ${cpaAlert.percentage >= 20 ? 'bg-emerald-500' : 'bg-slate-700'}`} />
                                    <div className={`flex-1 ${cpaAlert.percentage >= 40 ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                                    <div className={`flex-1 ${cpaAlert.percentage >= 60 ? 'bg-amber-500' : 'bg-slate-700'}`} />
                                    <div className={`flex-1 ${cpaAlert.percentage >= 80 ? 'bg-orange-500' : 'bg-slate-700'}`} />
                                    <div className={`flex-1 rounded-r-full ${cpaAlert.percentage >= 100 ? 'bg-rose-500' : 'bg-slate-700'}`} />
                                </div>
                                {/* Labels */}
                                <div className="flex justify-between mt-1">
                                    <span className="text-[8px] text-slate-600">0%</span>
                                    <span className="text-[8px] text-slate-600">60%</span>
                                    <span className="text-[8px] text-slate-600">100%</span>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-2 border-t border-white/5">
                                <div className="flex items-center gap-4">
                                    <div>
                                        <p className="text-[9px] text-slate-500">CPA Real</p>
                                        <p className="text-xs font-semibold text-white">{formatMoney(results.realCPA)}</p>
                                    </div>
                                    <div className="text-slate-600">→</div>
                                    <div>
                                        <p className="text-[9px] text-slate-500">CPA Límite</p>
                                        <p className="text-xs font-semibold text-slate-400">{formatMoney(breakEvenCPA)}</p>
                                    </div>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-[10px] font-semibold ${cpaAlert.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-400' :
                                    cpaAlert.color === 'amber' ? 'bg-amber-500/20 text-amber-400' :
                                        cpaAlert.color === 'orange' ? 'bg-orange-500/20 text-orange-400' :
                                            'bg-rose-500/20 text-rose-400'
                                    }`}>
                                    {cpaAlert.level === 'safe' ? '✓ Seguro' :
                                        cpaAlert.level === 'warning' ? '⚡ Monitorear' :
                                            cpaAlert.level === 'danger' ? '⚠️ Optimizar' : '🚨 Urgente'}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Note Input */}
                    <div className="mb-4">
                        <p className="text-[9px] text-slate-500 uppercase mb-2">Nota del día (opcional)</p>
                        <input
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Ej: Subí presupuesto, cambié creativo..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50 transition-colors"
                        />
                    </div>

                    {/* Tag Selector */}
                    <div className="mb-4">
                        <p className="text-[9px] text-slate-500 uppercase mb-2">Etiqueta del día (opcional)</p>
                        <div className="flex gap-2">
                            {[
                                { value: 'testeo', label: '🧪 Testeo', color: 'purple' },
                                { value: 'escalado', label: '🚀 Escalado', color: 'orange' },
                                { value: 'estable', label: '✅ Estable', color: 'emerald' }
                            ].map(tag => (
                                <button
                                    key={tag.value}
                                    onClick={() => setSelectedTag(selectedTag === tag.value ? null : tag.value as DayTag)}
                                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${selectedTag === tag.value
                                        ? tag.color === 'purple' ? 'bg-purple-500/30 text-purple-400 border border-purple-500/50'
                                            : tag.color === 'orange' ? 'bg-orange-500/30 text-orange-400 border border-orange-500/50'
                                                : 'bg-emerald-500/30 text-emerald-400 border border-emerald-500/50'
                                        : 'bg-white/5 text-slate-400 border border-white/10 hover:border-white/20'
                                        }`}
                                >
                                    {tag.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Save Button */}
                    <button
                        onClick={saveToHistory}
                        disabled={!selectedProductId || (inputs.dispatchedSales === 0 && inputs.adSpend === 0)}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-yellow-600 text-white font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <Plus size={16} /> Guardar Día {selectedTag && `(${selectedTag})`}
                    </button>
                </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-2 space-y-4">
                {/* Products List */}
                <div className="bg-[#111827]/80 backdrop-blur-xl rounded-3xl border border-white/5 p-5">
                    <h3 className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider mb-4">📦 Mis Productos</h3>

                    <div className="space-y-2 max-h-[180px] overflow-y-auto custom-scrollbar">
                        {products.length === 0 ? (
                            <div className="text-center py-4 text-slate-600">
                                <p className="text-xs">Sin productos guardados</p>
                                <p className="text-[10px] mt-1">Guarda escenarios en la Calculadora</p>
                            </div>
                        ) : (
                            products.map((product) => (
                                <button
                                    key={product.id}
                                    onClick={() => handleSelectProduct(product)}
                                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${selectedProductId === product.id
                                        ? 'bg-purple-500/20 border-purple-500/30'
                                        : 'bg-slate-900/30 border-white/5 hover:border-purple-500/20'
                                        }`}
                                >
                                    <div className="text-left">
                                        <p className="text-xs font-semibold text-white">{product.name}</p>
                                        <p className="text-[10px] text-slate-500">{formatMoney(product.sellingPrice)}</p>
                                    </div>
                                    {selectedProductId === product.id && (
                                        <div className="w-2 h-2 rounded-full bg-purple-400" />
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* History */}
                <div className="bg-[#111827]/80 backdrop-blur-xl rounded-3xl border border-white/5 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">📅 Historial</h3>
                        {productTotals.days > 0 && <span className="text-[9px] text-slate-600">{productTotals.days} días</span>}
                    </div>

                    {/* Totals */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="bg-slate-900/50 rounded-xl p-2 text-center">
                            <p className="text-[9px] text-slate-500 uppercase">Profit</p>
                            <p className={`text-sm font-bold ${productTotals.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {formatMoney(productTotals.totalProfit)}
                            </p>
                        </div>
                        <div className="bg-slate-900/50 rounded-xl p-2 text-center">
                            <p className="text-[9px] text-slate-500 uppercase">Ventas</p>
                            <p className="text-sm font-bold text-white">{productTotals.totalSales}</p>
                        </div>
                        <div className="bg-slate-900/50 rounded-xl p-2 text-center">
                            <p className="text-[9px] text-slate-500 uppercase">Ads</p>
                            <p className="text-sm font-bold text-orange-400">{formatMoney(productTotals.totalAdSpend)}</p>
                        </div>
                    </div>

                    {/* Trend Analysis */}
                    {
                        filteredHistory.length >= 2 && (
                            <div className="bg-gradient-to-r from-slate-900/60 to-slate-800/40 rounded-xl p-3 mb-4 border border-white/5">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-[9px] text-slate-500 uppercase tracking-wider">📈 Tendencia</p>
                                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${trendAnalysis.trend === 'up' ? 'bg-emerald-500/20 text-emerald-400' :
                                        trendAnalysis.trend === 'down' ? 'bg-rose-500/20 text-rose-400' :
                                            'bg-slate-500/20 text-slate-400'
                                        }`}>
                                        {trendAnalysis.trend === 'up' ? '↑' : trendAnalysis.trend === 'down' ? '↓' : '→'}
                                        {trendAnalysis.trend === 'up' ? ' Subiendo' :
                                            trendAnalysis.trend === 'down' ? ' Bajando' : ' Estable'}
                                    </div>
                                </div>

                                {/* Mini Chart */}
                                {'profits' in trendAnalysis && trendAnalysis.profits && (
                                    <div className="flex items-end gap-1 h-12 mb-2">
                                        {(trendAnalysis.profits as number[]).slice(0, 7).reverse().map((profit, i) => {
                                            const maxProfit = Math.max(...(trendAnalysis.profits as number[]).map(Math.abs));
                                            const height = maxProfit > 0 ? (Math.abs(profit) / maxProfit) * 100 : 0;
                                            return (
                                                <div
                                                    key={i}
                                                    className="flex-1 rounded-t transition-all"
                                                    style={{ height: `${Math.max(height, 10)}%` }}
                                                >
                                                    <div
                                                        className={`w-full h-full rounded-t ${profit >= 0 ? 'bg-emerald-500/60' : 'bg-rose-500/60'}`}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Stats Row */}
                                <div className="grid grid-cols-3 gap-2 text-center">
                                    <div>
                                        <p className="text-[8px] text-slate-600">Profit/Día</p>
                                        <p className={`text-[10px] font-bold ${trendAnalysis.avgProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {formatMoney(trendAnalysis.avgProfit)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[8px] text-slate-600">CPA Prom.</p>
                                        <p className="text-[10px] font-bold text-orange-400">{formatMoney(trendAnalysis.avgCPA)}</p>
                                    </div>
                                    <div>
                                        <p className="text-[8px] text-slate-600">Variación</p>
                                        <p className={`text-[10px] font-bold ${trendAnalysis.trendValue >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {trendAnalysis.trendValue >= 0 ? '+' : ''}{trendAnalysis.trendValue.toFixed(0)}%
                                        </p>
                                    </div>
                                </div>

                                {/* Best/Worst Day */}
                                {trendAnalysis.bestDay && trendAnalysis.worstDay && (
                                    <div className="flex gap-2 mt-2 pt-2 border-t border-white/5">
                                        <div className="flex-1 bg-emerald-500/10 rounded-lg p-1.5 text-center">
                                            <p className="text-[8px] text-emerald-400/60">Mejor</p>
                                            <p className="text-[9px] font-semibold text-emerald-400">{formatMoney(trendAnalysis.bestDay.profit)}</p>
                                        </div>
                                        <div className="flex-1 bg-rose-500/10 rounded-lg p-1.5 text-center">
                                            <p className="text-[8px] text-rose-400/60">Peor</p>
                                            <p className="text-[9px] font-semibold text-rose-400">{formatMoney(trendAnalysis.worstDay.profit)}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    }

                    {/* List */}
                    <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar">
                        {filteredHistory.length === 0 ? (
                            <div className="text-center py-4 text-slate-600">
                                <p className="text-xs">Sin registros</p>
                            </div>
                        ) : (
                            filteredHistory.map((record) => (
                                <div key={record.id} className="bg-slate-900/30 rounded-xl p-2 border border-white/5 hover:bg-slate-900/50 transition-colors group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${record.status === 'profitable' ? 'bg-emerald-400'
                                                : record.status === 'breakeven' ? 'bg-amber-400'
                                                    : 'bg-rose-400'
                                                }`} />
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-[10px] font-semibold text-white">{record.date}</p>
                                                    {record.tag && (
                                                        <span className={`text-[8px] px-1.5 rounded-full ${record.tag === 'testeo' ? 'bg-purple-500/20 text-purple-400' :
                                                            record.tag === 'escalado' ? 'bg-orange-500/20 text-orange-400' :
                                                                'bg-emerald-500/20 text-emerald-400'
                                                            }`}>
                                                            {record.tag.charAt(0).toUpperCase()}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[9px] text-slate-500">{record.productName}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <p className={`text-xs font-bold ${record.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {formatMoney(record.profit)}
                                            </p>
                                            <button
                                                onClick={(e) => deleteRecord(record.id, e)}
                                                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-rose-500/20 rounded-lg text-slate-500 hover:text-rose-400 transition-all"
                                                title="Eliminar registro"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                    {record.note && (
                                        <div className="mt-1 ml-4 pl-2 border-l border-white/10">
                                            <p className="text-[9px] text-slate-400 italic truncate">{record.note}</p>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Scale Simulator Toggle */}
                <button
                    onClick={() => setShowSimulator(!showSimulator)}
                    className={`w-full py-3 rounded-2xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${showSimulator
                        ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                        : 'bg-white/5 text-slate-400 border border-white/10 hover:text-white'
                        }`}
                >
                    🚀 {showSimulator ? 'Ocultar Simulador' : 'Simulador de Escala'}
                </button>
            </div>

            {/* SCALE SIMULATOR - Full Width */}
            {showSimulator && selectedProductId && (
                <div className="lg:col-span-5 bg-gradient-to-br from-orange-900/20 via-[#111827]/90 to-[#0f172a]/90 backdrop-blur-xl rounded-3xl border border-orange-500/20 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-sm font-bold text-orange-400">🚀 Simulador de Escala</h3>
                            <p className="text-[10px] text-slate-500">Proyecciones basadas en tu CPA histórico</p>
                        </div>
                        <div className="flex gap-4">
                            <div className="bg-slate-900/50 rounded-xl p-3 border border-white/5">
                                <label className="block text-[9px] text-slate-500 uppercase mb-1">Capital Disponible</label>
                                <div className="flex items-center gap-1">
                                    <span className="text-slate-500">$</span>
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={scaleCapital || ''}
                                        onChange={(e) => setScaleCapital(parseFloat(e.target.value) || 0)}
                                        className="w-20 bg-transparent text-lg font-bold text-white outline-none"
                                    />
                                </div>
                            </div>
                            <div className="bg-slate-900/50 rounded-xl p-3 border border-white/5">
                                <label className="block text-[9px] text-slate-500 uppercase mb-1">Días para Cobrar</label>
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    value={paymentDays || ''}
                                    onChange={(e) => setPaymentDays(parseInt(e.target.value) || 0)}
                                    className="w-12 bg-transparent text-lg font-bold text-white outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Info Badges */}
                    <div className="flex flex-wrap gap-3 mb-4">
<div className="px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20">
                            <span className="text-[10px] text-orange-400">CPA Promedio: </span>
                            <span className="text-xs font-bold text-orange-400">
                                {scaleProjections[0] ? formatMoney(scaleProjections[0].avgCPA) : '$6.00'}
                            </span>
                        </div>
                        <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                            <span className="text-[10px] text-emerald-400">Margen/Venta: </span>
                            <span className="text-xs font-bold text-emerald-400">
                                {scaleProjections[0] ? formatMoney(scaleProjections[0].marginPerSale) : formatMoney(breakEvenCPA * 0.7)}
                            </span>
                        </div>
                        <div className="px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20">
                            <span className="text-[10px] text-orange-400">CPA Límite: </span>
                            <span className="text-xs font-bold text-orange-400">{formatMoney(breakEvenCPA)}</span>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-[9px] text-slate-500 uppercase">
                                    <th className="text-left py-2 px-3">Ads/Día</th>
                                    <th className="text-center py-2 px-3">Ventas Est.</th>
                                    <th className="text-center py-2 px-3">Profit/Día</th>
                                    <th className="text-center py-2 px-3">Profit/Semana</th>
                                    <th className="text-center py-2 px-3">Profit/Mes</th>
                                    <th className="text-center py-2 px-3">Capital Req.</th>
                                    <th className="text-center py-2 px-3">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {scaleProjections.map((proj, i) => (
                                    <tr key={i} className={`border-t border-white/5 ${proj.isAffordable ? '' : 'opacity-40'}`}>
                                        <td className="py-3 px-3">
                                            <span className="text-sm font-bold text-white">{formatMoney(proj.dailySpend)}</span>
                                        </td>
                                        <td className="text-center py-3 px-3">
                                            <span className="text-sm text-slate-300">{proj.estimatedSales}</span>
                                        </td>
                                        <td className="text-center py-3 px-3">
                                            <span className={`text-sm font-semibold ${proj.dailyProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {formatMoney(proj.dailyProfit)}
                                            </span>
                                        </td>
                                        <td className="text-center py-3 px-3">
                                            <span className={`text-sm ${proj.weeklyProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {formatMoney(proj.weeklyProfit)}
                                            </span>
                                        </td>
                                        <td className="text-center py-3 px-3">
                                            <span className={`text-sm font-bold ${proj.monthlyProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {formatMoney(proj.monthlyProfit)}
                                            </span>
                                        </td>
                                        <td className="text-center py-3 px-3">
                                            <span className="text-sm text-orange-400">{formatMoney(proj.capitalNeeded)}</span>
                                        </td>
                                        <td className="text-center py-3 px-3">
                                            {proj.isAffordable ? (
                                                <span className="px-2 py-1 rounded-full text-[10px] bg-emerald-500/20 text-emerald-400">✓ Viable</span>
                                            ) : (
                                                <span className="px-2 py-1 rounded-full text-[10px] bg-rose-500/20 text-rose-400">✗ Sin capital</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Recommendation */}
                    {scaleProjections.length > 0 && (
                        <div className="mt-4 p-4 rounded-2xl bg-slate-900/50 border border-white/5">
                            <p className="text-[10px] text-slate-500 uppercase mb-1">💡 Recomendación</p>
                            {(() => {
                                const best = scaleProjections.filter(p => p.isAffordable && p.dailyProfit > 0).pop();
                                if (best) {
                                    return (
                                        <p className="text-sm text-slate-300">
                                            Con tu capital de <span className="text-white font-bold">{formatMoney(scaleCapital)}</span>,
                                            puedes gastar hasta <span className="text-orange-400 font-bold">{formatMoney(best.dailySpend)}/día</span> en ads
                                            para generar aproximadamente <span className="text-emerald-400 font-bold">{formatMoney(best.monthlyProfit)}/mes</span>.
                                        </p>
                                    );
                                }
                                return <p className="text-sm text-rose-400">Necesitas más historial de ventas para proyecciones precisas.</p>;
                            })()}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
