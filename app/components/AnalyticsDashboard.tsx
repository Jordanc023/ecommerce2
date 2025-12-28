'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Package, Target, Calendar, BarChart3, ArrowUpRight, ArrowDownRight } from 'lucide-react';

// Interfaces
interface DailyRecord {
    id: string;
    date: string;
    fullDate: string;
    productId: string;
    productName: string;
    inputs: {
        grossSales: number;
        dispatchedSales: number;
        adSpend: number;
    };
    profit: number;
    status: 'profitable' | 'loss' | 'breakeven';
    tag?: 'testeo' | 'escalado' | 'estable' | null;
    note?: string;
}

interface ProductSummary {
    id: string;
    name: string;
    totalProfit: number;
    totalSales: number;
    totalAds: number;
    avgCPA: number;
    days: number;
}

export function AnalyticsDashboard() {
    const [history, setHistory] = useState<DailyRecord[]>([]);
    const [selectedPeriod, setSelectedPeriod] = useState<'7' | '14' | '30' | 'all'>('30');
    const [widgetView, setWidgetView] = useState<'week' | 'calendar'>('week');

    // Cargar historial del Control Diario
    useEffect(() => {
        const saved = localStorage.getItem('daily_control_history');
        if (saved) {
            try {
                setHistory(JSON.parse(saved));
            } catch (e) {
                console.error('Error loading history:', e);
            }
        }
    }, []);

    // Filtrar por período
    const filteredHistory = useMemo(() => {
        if (selectedPeriod === 'all') return history;

        const days = parseInt(selectedPeriod);
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);

        return history.filter(r => {
            const recordDate = new Date(r.fullDate);
            return recordDate >= cutoff;
        });
    }, [history, selectedPeriod]);

    // KPIs principales
    const kpis = useMemo(() => {
        const totalProfit = filteredHistory.reduce((acc, r) => acc + r.profit, 0);
        const totalSales = filteredHistory.reduce((acc, r) => acc + r.inputs.dispatchedSales, 0);
        const totalAds = filteredHistory.reduce((acc, r) => acc + r.inputs.adSpend, 0);
        const avgCPA = totalSales > 0 ? totalAds / totalSales : 0;
        const roi = totalAds > 0 ? ((totalProfit / totalAds) * 100) : 0;
        const profitableDays = filteredHistory.filter(r => r.status === 'profitable').length;
        const totalDays = filteredHistory.length;

        return { totalProfit, totalSales, totalAds, avgCPA, roi, profitableDays, totalDays };
    }, [filteredHistory]);

    // Resumen por producto
    const productSummaries = useMemo(() => {
        const map = new Map<string, ProductSummary>();

        filteredHistory.forEach(r => {
            const existing = map.get(r.productId) || {
                id: r.productId,
                name: r.productName,
                totalProfit: 0,
                totalSales: 0,
                totalAds: 0,
                avgCPA: 0,
                days: 0
            };

            existing.totalProfit += r.profit;
            existing.totalSales += r.inputs.dispatchedSales;
            existing.totalAds += r.inputs.adSpend;
            existing.days += 1;
            existing.avgCPA = existing.totalSales > 0 ? existing.totalAds / existing.totalSales : 0;

            map.set(r.productId, existing);
        });

        return Array.from(map.values()).sort((a, b) => b.totalProfit - a.totalProfit);
    }, [filteredHistory]);

    // Datos para gráfico de barras (últimos 7-14 días)
    const chartData = useMemo(() => {
        const last14 = filteredHistory.slice(0, 14).reverse();
        return last14.map(r => ({
            date: r.date.split(' ').slice(0, 2).join(' '),
            profit: r.profit,
            status: r.status
        }));
    }, [filteredHistory]);

    // Comparativo semana actual vs anterior
    const weekComparison = useMemo(() => {
        const now = new Date();
        const thisWeekStart = new Date(now);
        thisWeekStart.setDate(now.getDate() - 7);
        const lastWeekStart = new Date(now);
        lastWeekStart.setDate(now.getDate() - 14);

        const thisWeek = history.filter(r => {
            const d = new Date(r.fullDate);
            return d >= thisWeekStart;
        });

        const lastWeek = history.filter(r => {
            const d = new Date(r.fullDate);
            return d >= lastWeekStart && d < thisWeekStart;
        });

        const thisProfit = thisWeek.reduce((a, r) => a + r.profit, 0);
        const lastProfit = lastWeek.reduce((a, r) => a + r.profit, 0);
        const change = lastProfit !== 0 ? ((thisProfit - lastProfit) / Math.abs(lastProfit)) * 100 : 0;

        return { thisProfit, lastProfit, change, thisWeekDays: thisWeek.length, lastWeekDays: lastWeek.length };
    }, [history]);

    const formatMoney = (n: number) => {
        if (!isFinite(n)) return '∞';
        return '$ ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Analytics <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Dashboard</span>
                    </h1>
                    <p className="text-slate-500 text-sm">Métricas de rendimiento del Control Diario</p>
                </div>

                {/* Period Selector */}
                <div className="flex gap-2 bg-white/5 rounded-xl p-1">
                    {[
                        { value: '7', label: '7D' },
                        { value: '14', label: '14D' },
                        { value: '30', label: '30D' },
                        { value: 'all', label: 'Todo' }
                    ].map(p => (
                        <button
                            key={p.value}
                            onClick={() => setSelectedPeriod(p.value as typeof selectedPeriod)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${selectedPeriod === p.value
                                ? 'bg-purple-500 text-white'
                                : 'text-slate-400 hover:text-white'
                                }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* KPIs Hero Section */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Profit */}
                <div className="bg-gradient-to-br from-emerald-500/20 via-[#0f172a] to-[#0f172a] rounded-2xl border border-emerald-500/20 p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-2xl" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                <DollarSign size={16} className="text-emerald-400" />
                            </div>
                            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Profit Total</span>
                        </div>
                        <p className={`text-2xl font-bold ${kpis.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {formatMoney(kpis.totalProfit)}
                        </p>
                        <p className="text-[10px] text-slate-600 mt-1">{kpis.totalDays} días registrados</p>
                    </div>
                </div>

                {/* Total Sales */}
<div className="bg-gradient-to-br from-orange-500/20 via-[#0f172a] to-[#0f172a] rounded-2xl border border-orange-500/20 p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/10 rounded-full blur-2xl" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
<div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
                                <Package size={16} className="text-orange-400" />
                            </div>
                            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Ventas Totales</span>
                        </div>
                        <p className="text-2xl font-bold text-white">{kpis.totalSales}</p>
                        <p className="text-[10px] text-slate-600 mt-1">unidades despachadas</p>
                    </div>
                </div>

                {/* Avg CPA */}
                <div className="bg-gradient-to-br from-orange-500/20 via-[#0f172a] to-[#0f172a] rounded-2xl border border-orange-500/20 p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/10 rounded-full blur-2xl" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
                                <Target size={16} className="text-orange-400" />
                            </div>
                            <span className="text-[10px] text-slate-500 uppercase tracking-wider">CPA Promedio</span>
                        </div>
                        <p className="text-2xl font-bold text-orange-400">{formatMoney(kpis.avgCPA)}</p>
                        <p className="text-[10px] text-slate-600 mt-1">{formatMoney(kpis.totalAds)} en ads</p>
                    </div>
                </div>

                {/* ROI */}
                <div className="bg-gradient-to-br from-purple-500/20 via-[#0f172a] to-[#0f172a] rounded-2xl border border-purple-500/20 p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full blur-2xl" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                <TrendingUp size={16} className="text-purple-400" />
                            </div>
                            <span className="text-[10px] text-slate-500 uppercase tracking-wider">ROI</span>
                        </div>
                        <p className={`text-2xl font-bold ${kpis.roi >= 0 ? 'text-purple-400' : 'text-rose-400'}`}>
                            {kpis.roi.toFixed(0)}%
                        </p>
                        <p className="text-[10px] text-slate-600 mt-1">{kpis.profitableDays}/{kpis.totalDays} días rentables</p>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart Section */}
                <div className="lg:col-span-2 bg-[#0f172a]/80 backdrop-blur-xl rounded-2xl border border-white/5 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <BarChart3 size={16} className="text-purple-400" />
                            <h3 className="text-sm font-semibold text-white">Profit Diario</h3>
                        </div>
                        <span className="text-[10px] text-slate-600">Últimos {chartData.length} días</span>
                    </div>

                    {chartData.length === 0 ? (
                        <div className="h-40 flex items-center justify-center text-slate-600 text-sm">
                            Sin datos. Registra días en Control Diario.
                        </div>
                    ) : (
                        <div className="h-44">
                            <div className="flex items-end gap-1 h-36">
                                {chartData.map((d, i) => {
                                    const maxProfit = Math.max(...chartData.map(x => Math.abs(x.profit)), 1);
                                    const heightPercent = (Math.abs(d.profit) / maxProfit) * 100;
                                    const heightPx = Math.max((heightPercent / 100) * 144, 12); // 144px = h-36
                                    return (
                                        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                                            <div
                                                className={`w-full rounded-t-sm ${d.status === 'profitable' ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' :
                                                    d.status === 'breakeven' ? 'bg-gradient-to-t from-amber-600 to-amber-400' :
                                                        'bg-gradient-to-t from-rose-600 to-rose-400'
                                                    }`}
                                                style={{ height: `${heightPx}px` }}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="flex gap-1 mt-2">
                                {chartData.map((d, i) => (
                                    <div key={i} className="flex-1 text-center">
                                        <span className="text-[8px] text-slate-600">{d.date}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Unified Widget: Week vs Calendar */}
                <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-2xl border border-white/5 p-5 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            {widgetView === 'week' ? <Calendar size={16} className="text-orange-400" /> : <BarChart3 size={16} className="text-pink-400" />}
                            <h3 className="text-sm font-semibold text-white">{widgetView === 'week' ? 'Esta Semana' : 'Calendario'}</h3>
                        </div>
                        <div className="flex bg-white/5 rounded-lg p-0.5">
                            <button
                                onClick={() => setWidgetView('week')}
                                className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all ${widgetView === 'week' ? 'bg-orange-500/20 text-orange-400' : 'text-slate-500 hover:text-white'}`}
                            >
                                Semana
                            </button>
                            <button
                                onClick={() => setWidgetView('calendar')}
                                className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all ${widgetView === 'calendar' ? 'bg-pink-500/20 text-pink-400' : 'text-slate-500 hover:text-white'}`}
                            >
                                Mes
                            </button>
                        </div>
                    </div>

                    {widgetView === 'week' ? (
                        <>
                            <div className="text-center mb-4 flex-1 flex flex-col justify-center">
                                <p className={`text-4xl font-bold ${weekComparison.thisProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {formatMoney(weekComparison.thisProfit)}
                                </p>
                                <p className="text-xs text-slate-600 mt-1">{weekComparison.thisWeekDays} días registrados</p>
                            </div>

                            <div className="flex items-center justify-center gap-2 mb-6">
                                {weekComparison.change >= 0 ? (
                                    <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400">
                                        <ArrowUpRight size={14} />
                                        <span className="text-sm font-semibold">+{weekComparison.change.toFixed(0)}%</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/20 text-rose-400">
                                        <ArrowDownRight size={14} />
                                        <span className="text-sm font-semibold">{weekComparison.change.toFixed(0)}%</span>
                                    </div>
                                )}
                                <span className="text-[10px] text-slate-500">vs semana anterior</span>
                            </div>

                            <div className="pt-4 border-t border-white/5 mt-auto">
                                <p className="text-[10px] text-slate-500 uppercase mb-1">Semana Anterior</p>
                                <p className={`text-lg font-semibold ${weekComparison.lastProfit >= 0 ? 'text-emerald-400/60' : 'text-rose-400/60'}`}>
                                    {formatMoney(weekComparison.lastProfit)}
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="space-y-4">
                            <div className="grid grid-cols-7 gap-1 mb-1">
                                {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map(d => (
                                    <div key={d} className="text-center text-[9px] text-slate-500 uppercase">{d}</div>
                                ))}
                            </div>
                            <div className="grid grid-cols-7 gap-1">
                                {(() => {
                                    const today = new Date();
                                    const year = today.getFullYear();
                                    const month = today.getMonth();
                                    const daysInMonth = new Date(year, month + 1, 0).getDate();
                                    const firstDay = new Date(year, month, 1).getDay();

                                    const days = [];
                                    for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} />);

                                    for (let i = 1; i <= daysInMonth; i++) {
                                        const date = new Date(year, month, i);
                                        const dateStr = date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
                                        const dayRecords = history.filter(r => r.date === dateStr);
                                        const totalProfit = dayRecords.reduce((acc, r) => acc + r.profit, 0);
                                        const hasRecords = dayRecords.length > 0;

                                        let bgColor = 'bg-white/5';
                                        let textColor = 'text-slate-600';

                                        if (hasRecords) {
                                            textColor = 'text-white';
                                            if (totalProfit > 0) bgColor = 'bg-emerald-500/80';
                                            else if (totalProfit === 0) bgColor = 'bg-amber-500/80';
                                            else bgColor = 'bg-rose-500/80';
                                        }

                                        days.push(
                                            <div
                                                key={i}
                                                className={`aspect-square rounded-md flex items-center justify-center text-[10px] font-bold ${bgColor} ${textColor} ${hasRecords ? 'cursor-help' : ''}`}
                                                title={hasRecords ? `Profit: ${formatMoney(totalProfit)}` : ''}
                                            >
                                                {i}
                                            </div>
                                        );
                                    }
                                    return days;
                                })()}
                            </div>
                            <div className="flex justify-between text-[8px] text-slate-500 pt-2 border-t border-white/5">
                                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Gain</span>
                                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Zero</span>
                                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Loss</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>


            <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-2xl border border-white/5 p-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Package size={16} className="text-purple-400" />
                        <h3 className="text-sm font-semibold text-white">Rendimiento por Producto</h3>
                    </div>
                    <span className="text-[10px] text-slate-600">{productSummaries.length} productos</span>
                </div>

                {productSummaries.length === 0 ? (
                    <div className="py-8 text-center text-slate-600 text-sm">
                        Sin datos de productos
                    </div>
                ) : (
                    <div className="space-y-3">
                        {productSummaries.map((p, i) => {
                            const maxProfit = Math.max(...productSummaries.map(x => x.totalProfit), 1);
                            const width = (p.totalProfit / maxProfit) * 100;
                            return (
                                <div key={p.id} className="group">
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-slate-600">#{i + 1}</span>
                                            <span className="text-sm font-semibold text-white">{p.name}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-[10px] text-slate-500">{p.totalSales} ventas</span>
                                            <span className={`text-sm font-bold ${p.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {formatMoney(p.totalProfit)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${p.totalProfit >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                            style={{ width: `${Math.max(width, 5)}%` }}
                                        />
                                    </div>
                                    <div className="flex items-center gap-4 mt-1">
                                        <span className="text-[9px] text-slate-600">CPA: {formatMoney(p.avgCPA)}</span>
                                        <span className="text-[9px] text-slate-600">Ads: {formatMoney(p.totalAds)}</span>
                                        <span className="text-[9px] text-slate-600">{p.days} días</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Detailed History Table */}
            <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-2xl border border-white/5 p-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-orange-400" />
                        <h3 className="text-sm font-semibold text-white">Historial Detallado</h3>
                    </div>
                    <span className="text-[10px] text-slate-600">{filteredHistory.length} registros</span>
                </div>

                {filteredHistory.length === 0 ? (
                    <div className="py-8 text-center text-slate-600 text-sm">
                        Sin registros en este período
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-[9px] text-slate-500 uppercase border-b border-white/5">
                                    <th className="text-left py-2 px-2">Fecha</th>
                                    <th className="text-left py-2 px-2">Producto</th>
                                    <th className="text-center py-2 px-2">Ventas</th>
                                    <th className="text-center py-2 px-2">Ads</th>
                                    <th className="text-center py-2 px-2">CPA</th>
                                    <th className="text-right py-2 px-2">Profit</th>
                                    <th className="text-center py-2 px-2">Tag</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredHistory.slice(0, 15).map((r) => (
                                    <tr key={r.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="py-2 px-2">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${r.status === 'profitable' ? 'bg-emerald-500' :
                                                    r.status === 'breakeven' ? 'bg-amber-500' : 'bg-rose-500'
                                                    }`} />
                                                <span className="text-xs text-white">{r.date}</span>
                                            </div>
                                        </td>
                                        <td className="py-2 px-2 text-xs text-slate-400">
                                            <div>{r.productName}</div>
                                            {r.note && <div className="text-[9px] text-slate-500 italic mt-0.5 max-w-[120px] truncate">{r.note}</div>}
                                        </td>
                                        <td className="py-2 px-2 text-xs text-center text-white">{r.inputs.dispatchedSales}</td>
                                        <td className="py-2 px-2 text-xs text-center text-orange-400">{formatMoney(r.inputs.adSpend)}</td>
                                        <td className="py-2 px-2 text-xs text-center text-orange-400">
                                            {r.inputs.dispatchedSales > 0
                                                ? formatMoney(r.inputs.adSpend / r.inputs.dispatchedSales)
                                                : '—'}
                                        </td>
                                        <td className={`py-2 px-2 text-xs text-right font-semibold ${r.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                            }`}>
                                            {formatMoney(r.profit)}
                                        </td>
                                        <td className="py-2 px-2 text-center">
                                            {r.tag && (
                                                <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${r.tag === 'testeo' ? 'bg-purple-500/20 text-purple-400' :
                                                    r.tag === 'escalado' ? 'bg-orange-500/20 text-orange-400' :
                                                        'bg-emerald-500/20 text-emerald-400'
                                                    }`}>
                                                    {r.tag === 'testeo' ? '🧪 Testeo' :
                                                        r.tag === 'escalado' ? '🚀 Escalado' : '✅ Estable'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredHistory.length > 15 && (
                            <p className="text-[10px] text-slate-600 text-center mt-3">
                                Mostrando 15 de {filteredHistory.length} registros
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
