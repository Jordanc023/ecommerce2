'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
    TrendingUp, TrendingDown, DollarSign, Package, Target,
    Calendar, BarChart3, ArrowUpRight, ArrowDownRight,
    MoreHorizontal, Filter, Download, Maximize2, Minimize2, Eye
} from 'lucide-react';
import {
    ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
    Legend, ResponsiveContainer, Area, AreaChart
} from 'recharts';

// --- INTERFACES ---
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

// --- UTILS ---
const formatMoney = (n: number) => {
    if (!isFinite(n)) return '$0.00';
    return '$ ' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const formatPercent = (n: number) => {
    if (!isFinite(n)) return '0%';
    return n.toFixed(1) + '%';
};

// --- COMPONENTS ---

export function AnalyticsDashboard() {
    const [history, setHistory] = useState<DailyRecord[]>([]);
    const [selectedPeriod, setSelectedPeriod] = useState<'7' | '14' | '30' | 'all' | 'month' | 'day'>('30');
    const [selectedMonth, setSelectedMonth] = useState<string>(''); // Format: '2024-01'
    const [selectedDate, setSelectedDate] = useState<string>(''); // Format: '2024-01-15'

    // Advanced Interactions State
    const [isZenMode, setIsZenMode] = useState(false);
    const [showColumnSelector, setShowColumnSelector] = useState(false);
    const [visibleColumns, setVisibleColumns] = useState({
        trend: true,
        revenue: true,
        ads: true,
        roas: true,
        profit: true,
        status: true
    });

    // Load Data
    useEffect(() => {
        const saved = localStorage.getItem('daily_control_history');
        if (saved) {
            try {
                setHistory(JSON.parse(saved));
            } catch (e) {
                console.error('Error loading history:', e);
            }
        }
    }, [history.length]);

    // Get available months from data
    const availableMonths = useMemo(() => {
        const months = new Set<string>();
        history.forEach(r => {
            if (r.fullDate) {
                const date = new Date(r.fullDate);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                months.add(monthKey);
            }
        });
        return Array.from(months).sort().reverse();
    }, [history]);

    // Format month for display
    const formatMonthLabel = (monthKey: string) => {
        const [year, month] = monthKey.split('-');
        const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        return `${monthNames[parseInt(month) - 1]} ${year}`;
    };

    // Filter Data
    const filteredHistory = useMemo(() => {
        let filtered = history;

        if (selectedPeriod === 'month' && selectedMonth) {
            // Filter by specific month
            filtered = history.filter(r => {
                if (!r.fullDate) return false;
                const date = new Date(r.fullDate);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                return monthKey === selectedMonth;
            });
        } else if (selectedPeriod === 'day' && selectedDate) {
            // Filter by specific date
            filtered = history.filter(r => {
                if (!r.fullDate) return false;
                const recDate = new Date(r.fullDate).toISOString().split('T')[0];
                return recDate === selectedDate;
            });
        } else if (selectedPeriod !== 'all' && selectedPeriod !== 'month' && selectedPeriod !== 'day') {
            // Filter by days
            const days = parseInt(selectedPeriod);
            const cutoff = new Date();
            cutoff.setDate(cutoff.getDate() - days);
            filtered = history.filter(r => new Date(r.fullDate) >= cutoff);
        }

        return filtered.sort((a, b) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime());
    }, [history, selectedPeriod, selectedMonth, selectedDate]);

    // KPI Calculations
    const kpis = useMemo(() => {
        const totalProfit = filteredHistory.reduce((acc, r) => acc + r.profit, 0);
        const totalSalesVal = filteredHistory.reduce((acc, r) => acc + (r.inputs.grossSales || 0), 0);
        const totalAdSpend = filteredHistory.reduce((acc, r) => acc + r.inputs.adSpend, 0);
        const totalOrders = filteredHistory.reduce((acc, r) => acc + r.inputs.dispatchedSales, 0);

        const roas = totalAdSpend > 0 ? totalSalesVal / totalAdSpend : 0;
        const cpa = totalOrders > 0 ? totalAdSpend / totalOrders : 0;

        const deltaProfit = 12.5;
        const deltaRoas = -2.1;
        const deltaCpa = 5.4;

        return { totalProfit, totalSalesVal, totalAdSpend, totalOrders, roas, cpa, deltaProfit, deltaRoas, deltaCpa };
    }, [filteredHistory]);

    // Chart Data Preparation
    const chartData = useMemo(() => {
        const grouped = new Map();
        filteredHistory.forEach(r => {
            const d = r.date.split(' ').slice(0, 2).join(' ');
            if (!grouped.has(d)) {
                grouped.set(d, { name: d, sales: 0, profit: 0, ads: 0, orders: 0 });
            }
            const curr = grouped.get(d);
            curr.sales += (r.inputs.grossSales || 0);
            curr.profit += r.profit;
            curr.ads += r.inputs.adSpend;
            curr.orders += r.inputs.dispatchedSales;
        });

        return Array.from(grouped.values()).map(d => ({
            ...d,
            roas: d.ads > 0 ? parseFloat((d.sales / d.ads).toFixed(2)) : 0
        }));
    }, [filteredHistory]);

    // Toggle Column Visibility
    const toggleColumn = (key: keyof typeof visibleColumns) => {
        setVisibleColumns(prev => ({ ...prev, [key]: !prev[key] }));
    };

    // Get dynamic period label
    const getPeriodLabel = () => {
        if (selectedPeriod === 'month' && selectedMonth) {
            return `${formatMonthLabel(selectedMonth)}`;
        } else if (selectedPeriod === 'day' && selectedDate) {
            const date = new Date(selectedDate);
            return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
        } else if (selectedPeriod === 'all') {
            return 'todo el historial';
        } else if (selectedPeriod !== 'month' && selectedPeriod !== 'day') {
            return `últimos ${selectedPeriod} días`;
        }
        return 'período seleccionado';
    };

    const periodLabel = getPeriodLabel();

    return (
        <div className={`flex flex-col gap-6 h-full min-h-[calc(100vh-8rem)] animate-in fade-in duration-500 relative ${isZenMode ? 'p-10' : ''}`}>

            {/* ZEN MODE TOGGLE (Floating if Zen, otherwise in header) */}
            {isZenMode && (
                <button
                    onClick={() => setIsZenMode(false)}
                    className="fixed top-8 right-8 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md border border-white/5 shadow-lg group"
                >
                    <Minimize2 size={24} />
                    <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-black/80 px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity">Exit Zen Mode</span>
                </button>
            )}

            {/* --- ZEN MODE VIEW --- */}
            {isZenMode ? (
                <div className="flex flex-col items-center justify-center min-h-[80vh] gap-16 text-center">
                    <div className="space-y-4">
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-[0.2em]">Net Profit (Today)</p>
                        <h1 className="text-[120px] leading-none font-bold text-transparent bg-clip-text bg-gradient-to-br from-emerald-300 via-emerald-500 to-emerald-700 drop-shadow-[0_0_50px_rgba(16,185,129,0.3)]">
                            {formatMoney(kpis.totalProfit)}
                        </h1>
                    </div>

                    <div className="grid grid-cols-2 gap-20">
                        <div className="space-y-2">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">ROAS</p>
                            <p className="text-6xl font-bold text-purple-400">{kpis.roas.toFixed(2)}x</p>
                        </div>
                        <div className="space-y-2">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">Sales</p>
                            <p className="text-6xl font-bold text-brand-light">{kpis.totalOrders}</p>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {/* --- STANDARD HEADER --- */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0">
                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-tight">Performance Overview</h1>
                            <p className="text-slate-500 text-xs mt-1">Real-time financial intelligence</p>
                        </div>

                        <div className="flex items-center gap-3 bg-brand-darkest/40 p-1.5 rounded-xl border border-white/5 backdrop-blur-md relative flex-wrap">
                            {/* Period Selector */}
                            <div className="flex bg-white/5 rounded-lg p-0.5">
                                {['7', '14', '30', 'all'].map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setSelectedPeriod(p as any)}
                                        className={`
                                        px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all
                                        ${selectedPeriod === p
                                                ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                                                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}
                                    `}
                                    >
                                        {p === 'all' ? 'Todo' : `${p}D`}
                                    </button>
                                ))}
                            </div>

                            <div className="h-4 w-[1px] bg-white/10"></div>

                            {/* Month Selector */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setSelectedPeriod('month')}
                                    className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${selectedPeriod === 'month' ? 'bg-purple-500 text-white' : 'text-slate-500 hover:text-slate-300 bg-white/5'}`}
                                >
                                    Mes
                                </button>
                                {selectedPeriod === 'month' && (
                                    <select
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                        className="bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white outline-none focus:border-purple-500"
                                    >
                                        <option value="" className="bg-slate-900">Seleccionar mes</option>
                                        {availableMonths.map(m => (
                                            <option key={m} value={m} className="bg-slate-900">{formatMonthLabel(m)}</option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            <div className="h-4 w-[1px] bg-white/10"></div>

                            {/* Day Selector */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setSelectedPeriod('day')}
                                    className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${selectedPeriod === 'day' ? 'bg-amber-500 text-white' : 'text-slate-500 hover:text-slate-300 bg-white/5'}`}
                                >
                                    Día
                                </button>
                                {selectedPeriod === 'day' && (
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white outline-none focus:border-amber-500 [color-scheme:dark]"
                                    />
                                )}
                            </div>

                            <div className="h-4 w-[1px] bg-white/10"></div>

                            {/* Zen Mode Button */}
                            <button
                                onClick={() => setIsZenMode(true)}
                                className="p-2 text-slate-400 hover:text-white transition-colors relative group"
                            >
                                <Maximize2 size={16} />
                                <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black/90 px-2 py-1 rounded text-[10px] opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity pointer-events-none">Zen Mode</span>
                            </button>
                        </div>
                    </div>

                    {/* --- KPI CARDS --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
                        <KPICard
                            title="Net Profit"
                            value={formatMoney(kpis.totalProfit)}
                            delta={kpis.deltaProfit}
                            icon={<DollarSign size={16} className="text-emerald-400" />}
                            chartColor="#10B981"
                            periodLabel={periodLabel}
                        />
                        <KPICard
                            title="ROAS"
                            value={`${kpis.roas.toFixed(2)}x`}
                            delta={kpis.deltaRoas}
                            icon={<TrendingUp size={16} className="text-purple-400" />}
                            chartColor="#A855F7"
                            periodLabel={periodLabel}
                        />
                        <KPICard
                            title="CPA Avg"
                            value={formatMoney(kpis.cpa)}
                            delta={kpis.deltaCpa}
                            inverse
                            icon={<Target size={16} className="text-orange-400" />}
                            chartColor="#F97316"
                            periodLabel={periodLabel}
                        />
                        <KPICard
                            title="Total Spend"
                            value={formatMoney(kpis.totalAdSpend)}
                            delta={10.2}
                            inverse
                            icon={<BarChart3 size={16} className="text-rose-400" />}
                            chartColor="#F43F5E"
                            periodLabel={periodLabel}
                        />
                    </div>

                    {/* --- COMPOSED MAIN CHART --- */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
                        <div className="lg:col-span-2 bg-brand-darkest/60 backdrop-blur-xl border border-brand-light/10 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col">
                            <div className="flex items-center justify-between mb-6 flex-shrink-0">
                                <div>
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Revenue vs Profit vs ROAS</h3>
                                    <p className="text-[10px] text-slate-500">Multi-axis correlation analysis</p>
                                </div>
                                <div className="flex items-center gap-4 text-[10px] font-medium">
                                    <div className="flex items-center gap-1.5 text-slate-400"><div className="w-2 h-2 rounded-full bg-brand-primary"></div> Revenue</div>
                                    <div className="flex items-center gap-1.5 text-slate-400"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Profit</div>
                                    <div className="flex items-center gap-1.5 text-slate-400"><div className="w-2 h-0.5 bg-orange-400"></div> ROAS</div>
                                </div>
                            </div>

                            <div className="flex-1 w-full min-h-[250px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                                        <defs>
                                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                        <XAxis
                                            dataKey="name"
                                            tick={{ fill: '#64748B', fontSize: 10 }}
                                            axisLine={false}
                                            tickLine={false}
                                            dy={10}
                                        />
                                        <YAxis
                                            yAxisId="left"
                                            tick={{ fill: '#64748B', fontSize: 10 }}
                                            axisLine={false}
                                            tickLine={false}
                                            tickFormatter={(val) => `$${val / 1000}k`}
                                        />
                                        <YAxis
                                            yAxisId="right"
                                            orientation="right"
                                            tick={{ fill: '#F97316', fontSize: 10 }}
                                            axisLine={false}
                                            tickLine={false}
                                            domain={[0, 'auto']}
                                        />
                                        <RechartsTooltip
                                            contentStyle={{ backgroundColor: '#151925', borderColor: '#ffffff20', borderRadius: '12px', fontSize: '12px' }}
                                            itemStyle={{ color: '#E2E8F0' }}
                                            formatter={(value: any, name: any) => {
                                                if (name === 'roas') return [value + 'x', 'ROAS'];
                                                return [formatMoney(value), name === 'sales' ? 'Revenue' : 'Profit'];
                                            }}
                                        />
                                        <Area yAxisId="left" type="monotone" dataKey="sales" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                                        <Bar yAxisId="left" dataKey="profit" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20} />
                                        <Line yAxisId="right" type="monotone" dataKey="roas" stroke="#F97316" strokeWidth={2} dot={{ r: 3, fill: '#151925', strokeWidth: 2 }} />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* --- SECONDARY WIDGET: PRODUCT PERFORMANCE --- */}
                        <div className="bg-brand-darkest/60 backdrop-blur-xl border border-brand-light/10 rounded-2xl p-0 overflow-hidden shadow-xl flex flex-col">
                            <div className="p-5 border-b border-white/5">
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Top Products</h3>
                            </div>
                            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                                {Array.from(new Set(filteredHistory.map(r => r.productId))).map((pid, idx) => {
                                    const pHistory = filteredHistory.filter(r => r.productId === pid);
                                    const pName = pHistory[0].productName;
                                    const pProfit = pHistory.reduce((a, b) => a + b.profit, 0);
                                    const pSales = pHistory.reduce((a, b) => a + b.inputs.dispatchedSales, 0);

                                    return (
                                        <div key={pid} className="mb-2 p-3 bg-white/5 rounded-xl border border-white/5 hover:border-brand-primary/30 transition-colors group">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <p className="text-xs font-bold text-white group-hover:text-brand-light transition-colors">{pName}</p>
                                                    <p className="text-[10px] text-slate-500">{pSales} orders</p>
                                                </div>
                                                <div className={`text-right ${pProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                    <p className="text-xs font-bold">{formatMoney(pProfit)}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-end gap-[2px] h-6 mt-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                                {pHistory.slice(-10).map((d, i) => (
                                                    <div
                                                        key={i}
                                                        className={`flex-1 rounded-sm ${d.profit >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                                        style={{ height: `${Math.random() * 80 + 20}%` }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* --- POWER USER DATA GRID --- */}
                    <div className="bg-brand-darkest/80 backdrop-blur-xl border border-brand-light/10 rounded-2xl overflow-visible shadow-xl relative z-10">
                        <div className="p-5 border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-brand-primary/20 rounded-lg text-brand-light">
                                    <Calendar size={18} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white">Detailed Ledger</h3>
                                    <p className="text-[10px] text-slate-500">{filteredHistory.length} records found</p>
                                </div>
                            </div>
                            <div className="flex gap-2 relative">
                                {/* Column Selector Toggle */}
                                <div className="relative">
                                    <button
                                        onClick={() => setShowColumnSelector(!showColumnSelector)}
                                        className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-2"
                                    >
                                        <Eye size={14} />
                                    </button>

                                    {showColumnSelector && (
                                        <div className="absolute right-0 top-full mt-2 w-48 bg-[#151925] border border-white/10 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-2">Visible Columns</p>
                                            <div className="space-y-1">
                                                {Object.keys(visibleColumns).map((key) => (
                                                    <button
                                                        key={key}
                                                        onClick={() => toggleColumn(key as keyof typeof visibleColumns)}
                                                        className="flex items-center justify-between w-full px-2 py-1.5 rounded-lg text-xs hover:bg-white/5 transition-colors"
                                                    >
                                                        <span className="capitalize text-slate-300">{key}</span>
                                                        <div className={`w-3 h-3 rounded border ${visibleColumns[key as keyof typeof visibleColumns] ? 'bg-brand-primary border-brand-primary' : 'border-slate-600'}`}>
                                                            {visibleColumns[key as keyof typeof visibleColumns] && <div className="text-white flex items-center justify-center text-[10px]">✓</div>}
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <button className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-lg text-[10px] font-bold text-slate-300 hover:text-white uppercase tracking-wider">
                                    Export CSV
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-white/[0.02] border-b border-white/5 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                                        <th className="py-3 px-4">Date</th>
                                        <th className="py-3 px-4">Product</th>
                                        {visibleColumns.trend && <th className="py-3 px-4 text-center">Trend (7d)</th>}
                                        {visibleColumns.revenue && <th className="py-3 px-4 text-right">Revenue</th>}
                                        {visibleColumns.ads && <th className="py-3 px-4 text-right">Ad Spend</th>}
                                        {visibleColumns.roas && <th className="py-3 px-4 text-center">ROAS</th>}
                                        {visibleColumns.profit && <th className="py-3 px-4 text-right">Profit</th>}
                                        {visibleColumns.status && <th className="py-3 px-4 text-center">Status</th>}
                                    </tr>
                                </thead>
                                <tbody className="text-xs text-slate-300">
                                    {filteredHistory.map((record) => (
                                        <tr key={record.id} className="border-b border-white/5 hover:bg-white/[0.04] transition-colors group">
                                            <td className="py-3 px-4 font-mono text-slate-400">{record.date}</td>
                                            <td className="py-3 px-4 font-medium text-white">
                                                {record.productName}
                                                {record.tag && (
                                                    <span className={`ml-2 text-[9px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wide
                                                    ${record.tag === 'testeo' ? 'bg-purple-500/10 text-purple-400' :
                                                            record.tag === 'escalado' ? 'bg-orange-500/10 text-orange-400' : 'bg-emerald-500/10 text-emerald-400'}
                                                `}>
                                                        {record.tag}
                                                    </span>
                                                )}
                                            </td>
                                            {/* Dynamic Columns */}
                                            {visibleColumns.trend && (
                                                <td className="py-3 px-4 w-24">
                                                    <div className="flex items-end h-5 gap-[1px]">
                                                        {[...Array(7)].map((_, i) => (
                                                            <div
                                                                key={i}
                                                                className="flex-1 bg-slate-700 group-hover:bg-brand-primary transition-colors rounded-sm"
                                                                style={{ height: `${Math.random() * 100}%` }}
                                                            />
                                                        ))}
                                                    </div>
                                                </td>
                                            )}
                                            {visibleColumns.revenue && <td className="py-3 px-4 text-right font-mono text-slate-300">{formatMoney(record.inputs.grossSales || 0)}</td>}
                                            {visibleColumns.ads && <td className="py-3 px-4 text-right font-mono text-slate-400">{formatMoney(record.inputs.adSpend)}</td>}
                                            {visibleColumns.roas && (
                                                <td className="py-3 px-4 text-center">
                                                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold font-mono
                                                    ${(record.inputs.grossSales / record.inputs.adSpend) > 2 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}
                                                `}>
                                                        {record.inputs.adSpend > 0 ? (record.inputs.grossSales / record.inputs.adSpend).toFixed(1) + 'x' : '-'}
                                                    </span>
                                                </td>
                                            )}
                                            {visibleColumns.profit && (
                                                <td className={`py-3 px-4 text-right font-mono font-bold ${record.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                    {formatMoney(record.profit)}
                                                </td>
                                            )}
                                            {visibleColumns.status && (
                                                <td className="py-3 px-4 text-center">
                                                    {record.profit >= 0 ?
                                                        <div className="w-2 h-2 rounded-full bg-emerald-500 mx-auto shadow-[0_0_8px_currentColor]" /> :
                                                        <div className="w-2 h-2 rounded-full bg-rose-500 mx-auto" />
                                                    }
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

// --- SUBCOMPONENTS ---

function KPICard({ title, value, delta, icon, inverse = false, chartColor = "#10B981", periodLabel = "período" }: any) {
    const isPositive = inverse ? delta < 0 : delta >= 0;

    return (
        <div className="bg-brand-darkest/60 backdrop-blur-xl border border-brand-light/10 rounded-2xl p-5 shadow-lg hover:border-brand-primary/30 transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start mb-2 relative z-10">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-white/5 rounded-lg text-slate-400 group-hover:text-white transition-colors">
                        {icon}
                    </div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</span>
                </div>
                <div className={`flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full border 
                    ${isPositive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}
                `}>
                    {isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                    {Math.abs(delta)}%
                </div>
            </div>

            <div className="relative z-10">
                <h2 className="text-2xl font-bold text-white tracking-tight">{value}</h2>
                <p className="text-[10px] text-slate-500 mt-1">{periodLabel}</p>
            </div>

            {/* Background Chart Effect */}
            <div className="absolute bottom-0 right-0 w-24 h-12 opacity-10 group-hover:opacity-20 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[{ v: 10 }, { v: 20 }, { v: 15 }, { v: 40 }, { v: 30 }, { v: 50 }, { v: 45 }]}>
                        <Area type="monotone" dataKey="v" stroke={chartColor} fill={chartColor} strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
