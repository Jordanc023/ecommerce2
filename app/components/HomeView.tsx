'use client';
import React, { useState, useEffect, useMemo } from 'react';
import {
    TrendingUp, TrendingDown, Activity,
    Zap, Flame, Target, Shield, Skull,
    ArrowRight, ExternalLink, RefreshCw,
    AlertTriangle, Bell
} from 'lucide-react';

// --- INTERFACES ---
interface HomeViewProps {
    onNavigate: (view: string) => void;
}

interface DailyRecord {
    id: string;
    date: string;
    fullDate: string;
    inputs: {
        grossSales: number;
        dispatchedSales: number;
        adSpend: number;
    };
    profit: number;
}

// Mission Interface (Sync with TasksView)
type Difficulty = 'NOVATO' | 'PROFESIONAL' | 'EXPERTO';
interface SubTask { id: string; text: string; completed: boolean; }
interface Mission {
    id: number;
    title: string;
    difficulty: Difficulty;
    status: 'TODO' | 'IN_PROGRESS' | 'DONE';
    xpReward: number;
    cashReward?: string;
    subtasks: SubTask[];
}

// --- CONSTANTS ---
const XP_LEVELS = [
    { threshold: 0, rank: 'Novato', level: 1 },
    { threshold: 500, rank: 'Aprendiz', level: 2 },
    { threshold: 1200, rank: 'Media Buyer', level: 3 },
    { threshold: 2500, rank: 'Estratega', level: 4 },
    { threshold: 5000, rank: 'Magnate', level: 5 },
    { threshold: 10000, rank: 'Leyenda', level: 6 },
];

export function HomeView({ onNavigate }: HomeViewProps) {
    const [xp, setXp] = useState(0);
    const [streak, setStreak] = useState(0);
    const [missions, setMissions] = useState<Mission[]>([]);
    const [dailyProfits, setDailyProfits] = useState<{ date: string, profit: number }[]>([]);
    const [alerts, setAlerts] = useState<{ id: number, type: 'warning' | 'success' | 'danger', message: string }[]>([]);
    const [metrics, setMetrics] = useState({
        profit: { val: 0, delta: 0, label: '$0.00' },
        spend: { val: 0, delta: 0, label: '$0.00' },
        orders: { val: 0, delta: 0, label: '0' },
        cpa: { val: 0, delta: 0, label: '$0.00' },
        roas: { val: 0, delta: 0, label: '0.00x' }
    });

    // Load Data
    useEffect(() => {
        // 1. RPG Stats
        const savedXP = localStorage.getItem('ecommerce-user-xp');
        if (savedXP) setXp(parseInt(savedXP, 10));

        const savedStreak = localStorage.getItem('ecommerce-streak');
        if (savedStreak) setStreak(parseInt(savedStreak, 10));

        // 2. Financial Data
        const savedHistory = localStorage.getItem('daily_control_history');
        if (savedHistory) {
            try {
                const history: DailyRecord[] = JSON.parse(savedHistory);
                const sorted = history.sort((a, b) => new Date(b.fullDate).getTime() - new Date(a.fullDate).getTime());

                // Periods: Last 30 Days vs Previous 30 Days
                const now = new Date();
                const past30 = new Date(); past30.setDate(now.getDate() - 30);
                const past60 = new Date(); past60.setDate(now.getDate() - 60);

                const currentPeriod = sorted.filter(r => new Date(r.fullDate) >= past30);
                const prevPeriod = sorted.filter(r => new Date(r.fullDate) >= past60 && new Date(r.fullDate) < past30);

                const calc = (recs: DailyRecord[]) => {
                    const profit = recs.reduce((a, b) => a + b.profit, 0);
                    const spend = recs.reduce((a, b) => a + b.inputs.adSpend, 0);
                    const orders = recs.reduce((a, b) => a + (b.inputs.dispatchedSales || 0), 0);
                    // Estimate Revenue for ROAS: Profit + Spend + (COGS approx?). 
                    // Since we lack COGS here, let's use DailyControlView logic: Revenue = dispatchedSales * sellingPrice.
                    // But sellingPrice varies per product. We can't sum it accurately without product history.
                    // Fallback: ROAS = N/A or use Profit Margin proxy. 
                    // Actually, let's just use calculated Profit and Spend.
                    return { profit, spend, orders };
                };

                const curr = calc(currentPeriod);
                const prev = calc(prevPeriod);

                const getDelta = (c: number, p: number) => p === 0 ? 0 : ((c - p) / p) * 100;

                const cpaCurr = curr.orders > 0 ? curr.spend / curr.orders : 0;
                const cpaPrev = prev.orders > 0 ? prev.spend / prev.orders : 0;

                // ROAS Estimation: Gross Sales (Units) / Spend? No.
                // We'll calculate ROAS if we have accurate Revenue. Since we store Profit, let's show Profit Margin or similar?
                // For now, let's persist the calculated Profit, Spend, CPA.

                setMetrics({
                    profit: {
                        val: curr.profit,
                        delta: getDelta(curr.profit, prev.profit),
                        label: `$${curr.profit.toLocaleString('en-US')}`
                    },
                    spend: {
                        val: curr.spend,
                        delta: getDelta(curr.spend, prev.spend),
                        label: `$${curr.spend.toLocaleString('en-US')}`
                    },
                    orders: {
                        val: curr.orders,
                        delta: getDelta(curr.orders, prev.orders),
                        label: curr.orders.toString()
                    },
                    cpa: {
                        val: cpaCurr,
                        delta: getDelta(cpaCurr, cpaPrev),
                        label: `$${cpaCurr.toFixed(2)}`
                    },
                    roas: { val: 0, delta: 0, label: 'N/A' }
                });

            } catch (e) {
                console.error("Dashboard Load Error", e);
            }
        }

        // 3. Load Missions
        const savedMissions = localStorage.getItem('ecommerce-missions-v1');
        if (savedMissions) {
            try {
                const parsed: Mission[] = JSON.parse(savedMissions);
                // Filter active and sort by priority (EXPERTO > PROFESIONAL > NOVATO)
                const priorityOrder: Record<Difficulty, number> = { 'EXPERTO': 0, 'PROFESIONAL': 1, 'NOVATO': 2 };
                const activeSorted = parsed
                    .filter(m => m.status !== 'DONE')
                    .sort((a, b) => priorityOrder[a.difficulty] - priorityOrder[b.difficulty]);
                setMissions(activeSorted.slice(0, 3)); // Top 3 Priority Missions
            } catch (e) {
                console.error('Error loading missions', e);
            }
        }
    }, [xp]);

    // Derived Stats
    const currentLevelInfo = XP_LEVELS.slice().reverse().find(l => xp >= l.threshold) || XP_LEVELS[0];
    const nextLevelInfo = XP_LEVELS.find(l => l.threshold > xp) || { threshold: xp * 1.5, rank: 'Maestro Absoluto', level: 7 };
    const xpProgress = Math.min(100, Math.max(0, ((xp - currentLevelInfo.threshold) / (nextLevelInfo.threshold - currentLevelInfo.threshold)) * 100));

    // Dynamic Ticker
    const tickerItems = [
        { label: 'PROFIT (30d)', value: metrics.profit.label, delta: `${metrics.profit.delta > 0 ? '+' : ''}${metrics.profit.delta.toFixed(1)}%`, isPositive: metrics.profit.delta >= 0 },
        { label: 'SPEND', value: metrics.spend.label, delta: `${metrics.spend.delta > 0 ? '+' : ''}${metrics.spend.delta.toFixed(1)}%`, isPositive: metrics.spend.delta <= 0 },
        { label: 'CPA AVG', value: metrics.cpa.label, delta: `${metrics.cpa.delta > 0 ? '+' : ''}${metrics.cpa.delta.toFixed(1)}%`, isPositive: metrics.cpa.delta <= 0 },
        { label: 'ORDERS', value: metrics.orders.label, delta: `${metrics.orders.delta > 0 ? '+' : ''}${metrics.orders.delta.toFixed(1)}%`, isPositive: metrics.orders.delta >= 0 },
    ];

    // Generate Smart Alerts based on metric changes
    useEffect(() => {
        const newAlerts: { id: number, type: 'warning' | 'success' | 'danger', message: string }[] = [];
        let alertId = 0;

        // Profit Alert
        if (metrics.profit.delta >= 20) {
            newAlerts.push({ id: alertId++, type: 'success', message: `¡Profit subió ${metrics.profit.delta.toFixed(0)}% vs periodo anterior!` });
        } else if (metrics.profit.delta <= -20) {
            newAlerts.push({ id: alertId++, type: 'danger', message: `Alerta: Profit cayó ${Math.abs(metrics.profit.delta).toFixed(0)}%` });
        }

        // CPA Alert
        if (metrics.cpa.delta >= 30) {
            newAlerts.push({ id: alertId++, type: 'warning', message: `CPA aumentó ${metrics.cpa.delta.toFixed(0)}% - revisar segmentación` });
        } else if (metrics.cpa.delta <= -20) {
            newAlerts.push({ id: alertId++, type: 'success', message: `CPA optimizado: bajó ${Math.abs(metrics.cpa.delta).toFixed(0)}%` });
        }

        // Spend Alert
        if (metrics.spend.delta >= 50) {
            newAlerts.push({ id: alertId++, type: 'warning', message: `Gasto aumentó ${metrics.spend.delta.toFixed(0)}% - monitorear ROI` });
        }

        // Orders Alert
        if (metrics.orders.delta <= -30 && metrics.orders.val > 0) {
            newAlerts.push({ id: alertId++, type: 'danger', message: `Pedidos cayeron ${Math.abs(metrics.orders.delta).toFixed(0)}%` });
        }

        // Default message if no alerts
        if (newAlerts.length === 0 && metrics.profit.val > 0) {
            newAlerts.push({ id: alertId++, type: 'success', message: 'Todo estable. ¡Sigue así!' });
        }

        setAlerts(newAlerts);
    }, [metrics]);

    // Extract 7-day profit data
    useEffect(() => {
        const savedHistory = localStorage.getItem('daily_control_history');
        if (savedHistory) {
            try {
                const history: DailyRecord[] = JSON.parse(savedHistory);
                const sorted = history.sort((a, b) => new Date(b.fullDate).getTime() - new Date(a.fullDate).getTime());
                const last7 = sorted.slice(0, 7).reverse(); // Most recent 7 days, oldest first
                setDailyProfits(last7.map(r => ({ date: r.date, profit: r.profit })));
            } catch (e) {
                console.error('Error loading daily profits', e);
            }
        }
    }, []);

    return (
        <div className="flex flex-col h-full w-full bg-transparent relative overflow-hidden font-sans">

            {/* 1. GLOBAL FINANCIAL TICKER */}
            <div className="w-full bg-black/40 border-y border-brand-accent/20 backdrop-blur-md overflow-hidden relative h-10 flex items-center mb-8">
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#0f172a] to-transparent z-10" />
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#0f172a] to-transparent z-10" />

                <div className="animate-ticker-slide flex gap-12 items-center whitespace-nowrap px-4 w-full">
                    {[...tickerItems, ...tickerItems, ...tickerItems].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 font-mono text-xs tracking-wider">
                            <span className="text-slate-500 font-bold">{item.label}</span>
                            <span className="text-white font-bold">{item.value}</span>
                            <span className={`text-[10px] ${item.isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {item.isPositive ? '▲' : '▼'}{item.delta}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* MAIN GRID */}
            <div className="grid grid-cols-12 gap-6 pb-20 px-2 lg:px-0">

                {/* --- ZONE A: RPG CHARACTER CARD --- */}
                <div className="col-span-12 lg:col-span-4 xl:col-span-3">
                    <div className="bg-gradient-to-b from-[#1a1f35] to-[#0f121d] border border-brand-primary/20 rounded-[32px] p-6 relative overflow-hidden shadow-2xl group">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary to-brand-accent opacity-50" />
                        <div className="absolute bottom-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-3xl group-hover:bg-brand-primary/20 transition-all" />

                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-darkest p-0.5 shadow-lg shadow-brand-primary/20 relative">
                                <div className="w-full h-full bg-[#131620] rounded-xl flex items-center justify-center overflow-hidden">
                                    <Shield size={32} className="text-brand-lightest" />
                                </div>
                                <div className="absolute -bottom-2 -right-2 bg-black/60 border border-brand-accent text-brand-lightest text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md">
                                    Lvl. {currentLevelInfo.level}
                                </div>
                            </div>
                            <div>
                                <h2 className="text-white font-bold text-lg leading-tight">Agente Jordan</h2>
                                <p className="text-brand-primary font-mono text-xs uppercase tracking-widest">{currentLevelInfo.rank}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="bg-black/30 rounded-xl p-3 border border-white/5 flex flex-col items-center justify-center relative overflow-hidden hover:border-orange-500/30 transition-colors">
                                <Flame size={18} className={`mb-1 ${streak > 0 ? 'text-orange-500 animate-pulse' : 'text-slate-600'}`} />
                                <span className="text-xl font-bold text-white font-mono">{streak}</span>
                                <span className="text-[9px] text-slate-500 uppercase tracking-widest">Días Racha</span>
                            </div>
                            <div className="bg-black/30 rounded-xl p-3 border border-white/5 flex flex-col items-center justify-center hover:border-brand-primary/30 transition-colors">
                                <Target size={18} className="text-brand-primary mb-1" />
                                <span className="text-xl font-bold text-white font-mono">{Math.floor(xp / 100)}</span>
                                <span className="text-[9px] text-slate-500 uppercase tracking-widest">Misiones</span>
                            </div>
                        </div>

                        <div className="relative pt-2">
                            <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-1">
                                <span>EXP ACTUAL</span>
                                <span>{xp} / {nextLevelInfo.threshold}</span>
                            </div>
                            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-brand-primary via-purple-500 to-emerald-400 shadow-[0_0_10px_rgba(168,85,247,0.5)] transition-all duration-1000"
                                    style={{ width: `${xpProgress}%` }}
                                />
                            </div>
                            <p className="text-[10px] text-slate-500 mt-2 text-center italic">
                                Siguiente rango: <span className="text-white font-bold">{nextLevelInfo.rank}</span> desbloquea nuevas herramientas.
                            </p>
                        </div>
                    </div>
                </div>

                {/* --- ZONE B: FINANCIAL MAINFRAME (REAL DATA) --- */}
                <div className="col-span-12 lg:col-span-8 xl:col-span-9 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

                    {/* KPI 1: NET PROFIT */}
                    <div className="bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all rounded-[24px] p-5 flex flex-col justify-between h-32 relative overflow-hidden group">
                        <div className="absolute bottom-0 left-0 w-full h-12 opacity-10 group-hover:opacity-20 transition-opacity">
                            <svg viewBox="0 0 100 20" className="fill-current text-emerald-500 w-full h-full" preserveAspectRatio="none">
                                <path d="M0,20 L0,10 L10,15 L20,5 L30,12 L40,8 L50,18 L60,5 L70,10 L80,0 L90,12 L100,20 Z" />
                            </svg>
                        </div>
                        <div className="flex justify-between items-start z-10">
                            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Utilidad Neta (30d)</span>
                            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400"><Activity size={16} /></span>
                        </div>
                        <div className="z-10">
                            <h3 className="text-2xl font-bold text-white font-mono tracking-tight">{metrics.profit.label}</h3>
                            <p className={`text-[10px] font-medium mt-1 ${metrics.profit.delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {metrics.profit.delta > 0 ? '+' : ''}{metrics.profit.delta.toFixed(1)}% vs periodo ant.
                            </p>
                        </div>
                    </div>

                    {/* KPI 2: CPA AVG */}
                    <div className="bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all rounded-[24px] p-5 flex flex-col justify-between h-32 relative overflow-hidden group">
                        <div className="absolute bottom-0 left-0 w-full h-12 opacity-10 group-hover:opacity-20 transition-opacity">
                            <svg viewBox="0 0 100 20" className="fill-current text-purple-500 w-full h-full" preserveAspectRatio="none">
                                <path d="M0,20 L0,15 L10,10 L20,18 L30,12 L40,15 L50,10 L60,5 L70,15 L80,10 L90,18 L100,20 Z" />
                            </svg>
                        </div>
                        <div className="flex justify-between items-start z-10">
                            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">CPA Promedio</span>
                            <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400"><Target size={16} /></span>
                        </div>
                        <div className="z-10">
                            <h3 className="text-2xl font-bold text-white font-mono tracking-tight">{metrics.cpa.label}</h3>
                            <p className={`text-[10px] font-medium mt-1 ${metrics.cpa.delta <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {metrics.cpa.delta > 0 ? '+' : ''}{metrics.cpa.delta.toFixed(1)}% vs periodo ant.
                            </p>
                        </div>
                    </div>

                    {/* KPI 3: AD SPEND */}
                    <div className="bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all rounded-[24px] p-5 flex flex-col justify-between h-32 relative overflow-hidden group">
                        <div className="absolute bottom-0 left-0 w-full h-12 opacity-10 group-hover:opacity-20 transition-opacity">
                            <svg viewBox="0 0 100 20" className="fill-current text-blue-500 w-full h-full" preserveAspectRatio="none">
                                <path d="M0,20 L0,18 L10,15 L20,12 L30,10 L40,8 L50,5 L60,4 L70,3 L80,2 L90,1 L100,20 Z" />
                            </svg>
                        </div>
                        <div className="flex justify-between items-start z-10">
                            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Inversión (30d)</span>
                            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400"><Zap size={16} /></span>
                        </div>
                        <div className="z-10">
                            <h3 className="text-2xl font-bold text-white font-mono tracking-tight">{metrics.spend.label}</h3>
                            <p className="text-[10px] text-blue-400 font-medium mt-1">Presupuesto Activo</p>
                        </div>
                    </div>

                    {/* KPI 4: ORDERS */}
                    <div className="bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all rounded-[24px] p-5 flex flex-col justify-between h-32 relative overflow-hidden group">
                        <div className="absolute bottom-0 left-0 w-full h-12 opacity-10 group-hover:opacity-20 transition-opacity">
                            <svg viewBox="0 0 100 20" className="fill-current text-amber-500 w-full h-full" preserveAspectRatio="none">
                                <path d="M0,20 L0,15 L10,12 L20,15 L30,10 L40,8 L50,12 L60,10 L70,8 L80,5 L90,8 L100,20 Z" />
                            </svg>
                        </div>
                        <div className="flex justify-between items-start z-10">
                            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Pedidos (30d)</span>
                            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400"><RefreshCw size={16} /></span>
                        </div>
                        <div className="z-10">
                            <h3 className="text-2xl font-bold text-white font-mono tracking-tight">{metrics.orders.label}</h3>
                            <p className={`text-[10px] font-medium mt-1 ${metrics.orders.delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {metrics.orders.delta > 0 ? '+' : ''}{metrics.orders.delta.toFixed(1)}% vs periodo ant.
                            </p>
                        </div>
                    </div>

                    {/* --- ZONE C: ACTIVE OPERATIONS --- */}
                    <div className="col-span-1 md:col-span-2 xl:col-span-4 bg-brand-darkest/40 border border-white/5 rounded-[32px] p-6 lg:p-8 backdrop-blur-xl flex flex-col lg:flex-row gap-8">

                        {/* LEFT: ACTIVE QUESTS */}
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Skull className="text-brand-primary" size={20} />
                                    Misiones Prioritarias
                                </h3>
                                <button onClick={() => onNavigate('tasks')} className="text-xs text-brand-primary hover:text-white transition-colors font-bold uppercase tracking-widest flex items-center gap-1">
                                    Ver Todas <ArrowRight size={12} />
                                </button>
                            </div>

                            <div className="space-y-3">
                                {/* DYNAMIC MISSIONS FROM LOCALSTORAGE */}
                                {missions.length === 0 ? (
                                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                                        <p className="text-sm text-slate-500">No hay misiones activas.</p>
                                        <button
                                            onClick={() => onNavigate('tasks')}
                                            className="mt-2 text-xs text-brand-primary hover:underline"
                                        >
                                            Crear una nueva misión →
                                        </button>
                                    </div>
                                ) : (
                                    missions.map((mission) => {
                                        const diffColors = {
                                            'NOVATO': { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400', glow: 'from-emerald-500/10' },
                                            'PROFESIONAL': { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400', glow: 'from-amber-500/10' },
                                            'EXPERTO': { bg: 'bg-rose-500/10', border: 'border-rose-500/30', text: 'text-rose-400', glow: 'from-rose-500/10' }
                                        }[mission.difficulty];

                                        const completedSubs = mission.subtasks.filter(s => s.completed).length;
                                        const totalSubs = mission.subtasks.length;
                                        const percent = totalSubs > 0 ? (completedSubs / totalSubs) * 100 : (mission.status === 'IN_PROGRESS' ? 50 : 0);

                                        return (
                                            <div
                                                key={mission.id}
                                                onClick={() => onNavigate('tasks')}
                                                className={`p-4 rounded-xl bg-gradient-to-r ${diffColors.glow} to-transparent border ${diffColors.border} hover:border-opacity-80 transition-all cursor-pointer group flex items-center gap-4`}
                                            >
                                                <div className={`w-10 h-10 rounded-lg ${diffColors.bg} flex items-center justify-center ${diffColors.text}`}>
                                                    <Target size={20} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-center mb-1 gap-2">
                                                        <h4 className="text-sm font-bold text-white group-hover:text-brand-lightest transition-colors truncate">{mission.title}</h4>
                                                        <span className={`text-[10px] ${diffColors.bg} ${diffColors.text} px-2 py-0.5 rounded border ${diffColors.border} uppercase font-bold shrink-0`}>
                                                            {mission.xpReward} XP
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full ${diffColors.text.replace('text-', 'bg-')} shadow-[0_0_8px_currentColor] transition-all`}
                                                                style={{ width: `${percent}%` }}
                                                            />
                                                        </div>
                                                        <span className={`text-[9px] font-mono ${diffColors.text} uppercase shrink-0`}>{mission.difficulty}</span>
                                                    </div>
                                                </div>
                                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <ArrowRight className={diffColors.text} size={16} />
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        {/* RIGHT: QUICK LAUNCHPAD */}
                        <div className="w-full lg:w-1/3 xl:w-1/4 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-8">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Acceso Rápido</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <a href="https://adsmanager.facebook.com" target="_blank" className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 hover:bg-blue-600/20 border border-white/5 hover:border-blue-500/50 transition-all group">
                                    <span className="text-2xl mb-2 grayscale group-hover:grayscale-0 transition-all">📢</span>
                                    <span className="text-[10px] font-bold text-slate-400 group-hover:text-white uppercase">Ads Mgr</span>
                                </a>
                                <a href="https://aliexpress.com" target="_blank" className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 hover:bg-orange-600/20 border border-white/5 hover:border-orange-500/50 transition-all group">
                                    <span className="text-2xl mb-2 grayscale group-hover:grayscale-0 transition-all">📦</span>
                                    <span className="text-[10px] font-bold text-slate-400 group-hover:text-white uppercase">AliExpress</span>
                                </a>
                                <a href="https://chat.openai.com" target="_blank" className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 hover:bg-emerald-600/20 border border-white/5 hover:border-emerald-500/50 transition-all group">
                                    <span className="text-2xl mb-2 grayscale group-hover:grayscale-0 transition-all">🤖</span>
                                    <span className="text-[10px] font-bold text-slate-400 group-hover:text-white uppercase">ChatGPT</span>
                                </a>
                                <button onClick={() => onNavigate('calculator')} className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 hover:bg-brand-primary/20 border border-white/5 hover:border-brand-primary/50 transition-all group">
                                    <span className="text-2xl mb-2 grayscale group-hover:grayscale-0 transition-all">🧮</span>
                                    <span className="text-[10px] font-bold text-slate-400 group-hover:text-white uppercase">Calc</span>
                                </button>
                            </div>
                        </div>

                    </div>
                </div>

                {/* --- ZONE D: DATA WIDGETS --- */}
                <div className="col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">

                    {/* WIDGET 1: SMART ALERTS */}
                    <div className="bg-gradient-to-br from-amber-500/5 to-transparent border border-amber-500/20 rounded-[24px] p-6 backdrop-blur-xl relative overflow-hidden group hover:border-amber-500/40 transition-all">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 relative">
                                <Bell size={20} />
                                {alerts.length > 0 && (
                                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-brand-darkest text-[9px] font-bold rounded-full flex items-center justify-center">
                                        {alerts.length}
                                    </span>
                                )}
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white">Alertas Inteligentes</h4>
                                <p className="text-[10px] text-slate-500">Cambios importantes en métricas</p>
                            </div>
                        </div>

                        <div className="space-y-2 max-h-32 overflow-y-auto custom-scrollbar pr-2">
                            {alerts.length === 0 ? (
                                <p className="text-xs text-slate-600 text-center py-4">Sin alertas activas</p>
                            ) : (
                                alerts.map((alert) => {
                                    const colors = {
                                        success: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400', icon: '✓' },
                                        warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400', icon: '⚠' },
                                        danger: { bg: 'bg-rose-500/10', border: 'border-rose-500/30', text: 'text-rose-400', icon: '!' }
                                    }[alert.type];

                                    return (
                                        <div
                                            key={alert.id}
                                            className={`p-3 rounded-xl ${colors.bg} border ${colors.border} flex items-start gap-3`}
                                        >
                                            <span className={`${colors.text} text-sm font-bold shrink-0`}>{colors.icon}</span>
                                            <p className={`text-xs ${colors.text} leading-relaxed`}>{alert.message}</p>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* WIDGET 2: MINI PROFIT CHART (7 DAYS) */}
                    <div className="bg-gradient-to-br from-emerald-500/5 to-transparent border border-emerald-500/20 rounded-[24px] p-6 backdrop-blur-xl relative overflow-hidden group hover:border-emerald-500/40 transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                                    <TrendingUp size={20} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white">Profit Últimos 7 Días</h4>
                                    <p className="text-[10px] text-slate-500">Tendencia diaria</p>
                                </div>
                            </div>
                            {dailyProfits.length > 0 && (
                                <div className="text-right">
                                    <p className="text-lg font-bold font-mono text-emerald-400">
                                        ${dailyProfits.reduce((a, b) => a + b.profit, 0).toLocaleString()}
                                    </p>
                                    <p className="text-[10px] text-slate-500">Total 7d</p>
                                </div>
                            )}
                        </div>

                        {dailyProfits.length === 0 ? (
                            <div className="h-24 flex items-center justify-center">
                                <p className="text-xs text-slate-600">Sin datos de los últimos 7 días</p>
                            </div>
                        ) : (
                            <div className="relative h-24">
                                {/* SVG Sparkline Chart */}
                                <svg viewBox="0 0 300 80" className="w-full h-full" preserveAspectRatio="none">
                                    {/* Gradient Definition */}
                                    <defs>
                                        <linearGradient id="profitGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                            <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.3" />
                                            <stop offset="100%" stopColor="rgb(16, 185, 129)" stopOpacity="0" />
                                        </linearGradient>
                                    </defs>

                                    {/* Area Fill */}
                                    {(() => {
                                        const profits = dailyProfits.map(d => d.profit);
                                        const max = Math.max(...profits, 1);
                                        const min = Math.min(...profits, 0);
                                        const range = max - min || 1;
                                        const stepX = 300 / (profits.length - 1 || 1);

                                        const points = profits.map((p, i) => ({
                                            x: i * stepX,
                                            y: 75 - ((p - min) / range) * 65
                                        }));

                                        const pathD = points.length > 0
                                            ? `M ${points[0].x},${points[0].y} ` +
                                            points.slice(1).map(p => `L ${p.x},${p.y}`).join(' ') +
                                            ` L ${points[points.length - 1].x},80 L 0,80 Z`
                                            : '';

                                        return <path d={pathD} fill="url(#profitGradient)" />;
                                    })()}

                                    {/* Line */}
                                    {(() => {
                                        const profits = dailyProfits.map(d => d.profit);
                                        const max = Math.max(...profits, 1);
                                        const min = Math.min(...profits, 0);
                                        const range = max - min || 1;
                                        const stepX = 300 / (profits.length - 1 || 1);

                                        const points = profits.map((p, i) => ({
                                            x: i * stepX,
                                            y: 75 - ((p - min) / range) * 65
                                        }));

                                        const pathD = points.length > 0
                                            ? `M ${points[0].x},${points[0].y} ` +
                                            points.slice(1).map(p => `L ${p.x},${p.y}`).join(' ')
                                            : '';

                                        return <path d={pathD} fill="none" stroke="rgb(16, 185, 129)" strokeWidth="2" />;
                                    })()}

                                    {/* Data Points */}
                                    {(() => {
                                        const profits = dailyProfits.map(d => d.profit);
                                        const max = Math.max(...profits, 1);
                                        const min = Math.min(...profits, 0);
                                        const range = max - min || 1;
                                        const stepX = 300 / (profits.length - 1 || 1);

                                        return profits.map((p, i) => {
                                            const x = i * stepX;
                                            const y = 75 - ((p - min) / range) * 65;
                                            return (
                                                <circle
                                                    key={i}
                                                    cx={x}
                                                    cy={y}
                                                    r="4"
                                                    fill={p >= 0 ? 'rgb(16, 185, 129)' : 'rgb(239, 68, 68)'}
                                                    className="drop-shadow-[0_0_4px_rgba(16,185,129,0.5)]"
                                                />
                                            );
                                        });
                                    })()}
                                </svg>

                                {/* Day Labels */}
                                <div className="flex justify-between mt-2">
                                    {dailyProfits.map((d, i) => (
                                        <span key={i} className="text-[9px] font-mono text-slate-600">{d.date}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
