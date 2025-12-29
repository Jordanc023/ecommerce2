import React, { useState, useEffect } from 'react';
import { cn } from "@/lib/utils";
import { Trash2, Plus, X, CheckSquare, Target, Zap, Trophy, Shield, Flame, Sword, Bot, Sparkles } from 'lucide-react';

// 1. Interfaces & Types
interface SubTask {
    id: string;
    text: string;
    completed: boolean;
}

type Difficulty = 'NOVATO' | 'PROFESIONAL' | 'EXPERTO';

interface Mission {
    id: number;
    title: string;
    difficulty: Difficulty;
    status: 'TODO' | 'IN_PROGRESS' | 'DONE';
    xpReward: number;
    cashReward?: string;
    subtasks: SubTask[];
    dateCreated: number;
}

const INITIAL_MISSIONS: Mission[] = [
    {
        id: 1,
        title: 'Eliminar Anuncios de Bajo Rendimiento',
        difficulty: 'NOVATO',
        status: 'TODO',
        xpReward: 150,
        cashReward: 'Protección de Ganancias',
        dateCreated: Date.now(),
        subtasks: [
            { id: 's1', text: 'Identificar anuncios con ROAS < 1.5', completed: false },
            { id: 's2', text: 'Apagar conjuntos de anuncios', completed: false }
        ]
    },
    {
        id: 2,
        title: 'Lanzar Campaña de Escalado',
        difficulty: 'EXPERTO',
        status: 'IN_PROGRESS',
        xpReward: 1000,
        cashReward: '+$500/día',
        dateCreated: Date.now() - 100000,
        subtasks: [
            { id: 's3', text: 'Crear 3 nuevos creativos', completed: true },
            { id: 's4', text: 'Configurar Campaña CBO', completed: false },
            { id: 's5', text: 'Lanzar a medianoche', completed: false }
        ]
    },
    {
        id: 3,
        title: 'Negociar Lote con Proveedor',
        difficulty: 'PROFESIONAL',
        status: 'TODO',
        xpReward: 450,
        cashReward: 'Ahorrar 10%',
        dateCreated: Date.now() - 200000,
        subtasks: []
    },
];

// 2. Constants for Ranks
const XP_LEVELS = [
    { threshold: 0, rank: 'Novato', level: 1 },
    { threshold: 500, rank: 'Aprendiz', level: 2 },
    { threshold: 1200, rank: 'Media Buyer', level: 3 },
    { threshold: 2500, rank: 'Estratega', level: 4 },
    { threshold: 5000, rank: 'Magnate', level: 5 },
    { threshold: 10000, rank: 'Leyenda', level: 6 },
];

const AI_SUGGESTIONS = [
    "Detectado ROAS bajo en Ad #2. Sugerencia: Pausar y duplicar creativo ganador.",
    "Inventario crítico en Lote 3. Sugerencia: Negociar reabastecimiento urgente.",
    "Tendencia alcista en CTR. Sugerencia: Aumentar presupuesto un 20% en AdSet Principal.",
    "Tasa de rebote alta en página de producto. Sugerencia: Optimizar velocidad de carga.",
    "Oportunidad de Upsell detectada. Sugerencia: Crear bundle con Producto B."
];

export function TasksView() {
    const [missions, setMissions] = useState<Mission[]>([]);
    const [xp, setXp] = useState(0);
    const [streak, setStreak] = useState(0);
    const [lastActiveDate, setLastActiveDate] = useState<string | null>(null);
    const [showConfetti, setShowConfetti] = useState(false); // [NEW] Confetti State
    const [aiSuggestion, setAiSuggestion] = useState(AI_SUGGESTIONS[0]); // [NEW] AI State

    // Helper to get current level info
    const currentLevelInfo = XP_LEVELS.slice().reverse().find(l => xp >= l.threshold) || XP_LEVELS[0];
    const nextLevelInfo = XP_LEVELS.find(l => l.threshold > xp) || { threshold: xp * 1.5, rank: 'Max', level: 7 };

    // Create Modal State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newDifficulty, setNewDifficulty] = useState<Difficulty>('NOVATO');
    const [newSubtasksRaw, setNewSubtasksRaw] = useState('');

    // Detail Modal State
    const [selectedMission, setSelectedMission] = useState<Mission | null>(null);

    // Load from Local Storage on Mount
    useEffect(() => {
        // Load Missions
        const savedMissions = localStorage.getItem('ecommerce-missions-v1');
        if (savedMissions) {
            try { setMissions(JSON.parse(savedMissions)); } catch (e) { setMissions(INITIAL_MISSIONS); }
        } else { setMissions(INITIAL_MISSIONS); }

        // Load XP
        const savedXP = localStorage.getItem('ecommerce-user-xp');
        if (savedXP) setXp(parseInt(savedXP, 10));

        // Load Streak Logic
        const savedStreak = parseInt(localStorage.getItem('ecommerce-streak') || '0');
        const savedLastDate = localStorage.getItem('ecommerce-last-active');

        const today = new Date().toDateString();

        if (savedLastDate) {
            const lastDate = new Date(savedLastDate);
            const yesterDate = new Date();
            yesterDate.setDate(yesterDate.getDate() - 1);

            if (savedLastDate !== today && savedLastDate !== yesterDate.toDateString()) {
                setStreak(0);
            } else {
                setStreak(savedStreak);
            }
            setLastActiveDate(savedLastDate);
        } else {
            setStreak(0);
        }

        // Random AI Suggestion
        setAiSuggestion(AI_SUGGESTIONS[Math.floor(Math.random() * AI_SUGGESTIONS.length)]);

    }, []);

    // Save to Local Storage on Change
    useEffect(() => {
        if (missions.length > 0) localStorage.setItem('ecommerce-missions-v1', JSON.stringify(missions));
        localStorage.setItem('ecommerce-user-xp', xp.toString());
        localStorage.setItem('ecommerce-streak', streak.toString());
        if (lastActiveDate) localStorage.setItem('ecommerce-last-active', lastActiveDate);
    }, [missions, xp, streak, lastActiveDate]);

    // Confetti Effect Reset
    useEffect(() => {
        if (showConfetti) {
            const timer = setTimeout(() => setShowConfetti(false), 3000); // 3s confetti duration
            return () => clearTimeout(timer);
        }
    }, [showConfetti]);

    const addMission = () => {
        if (!newTitle.trim()) return;

        const subtasksList: SubTask[] = newSubtasksRaw.split('\n')
            .filter(line => line.trim().length > 0)
            .map(line => ({
                id: Date.now() + Math.random().toString(),
                text: line.trim(),
                completed: false
            }));

        // Calculate dynamic rewards based on difficulty/subtasks
        const baseXP = newDifficulty === 'NOVATO' ? 150 : newDifficulty === 'PROFESIONAL' ? 450 : 1000;
        const subtaskBonus = subtasksList.length * 20;

        const newMission: Mission = {
            id: Date.now(),
            title: newTitle,
            difficulty: newDifficulty,
            status: 'TODO',
            xpReward: baseXP + subtaskBonus,
            subtasks: subtasksList,
            dateCreated: Date.now()
        };

        setMissions([...missions, newMission]);
        setNewTitle('');
        setNewSubtasksRaw('');
        setIsCreateModalOpen(false);
    };

    const deleteMission = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        setMissions(missions.filter(m => m.id !== id));
        if (selectedMission?.id === id) setSelectedMission(null);
    };

    const toggleSubtask = (missionId: number, subtaskId: string) => {
        const updatedMissions = missions.map(m => {
            if (m.id === missionId) {
                const updatedSubtasks = m.subtasks.map(s =>
                    s.id === subtaskId ? { ...s, completed: !s.completed } : s
                );
                return { ...m, subtasks: updatedSubtasks };
            }
            return m;
        });
        setMissions(updatedMissions);
        if (selectedMission?.id === missionId) {
            setSelectedMission(updatedMissions.find(m => m.id === missionId) || null);
        }
    };

    const markComplete = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        const mission = missions.find(m => m.id === id);
        if (mission && mission.status !== 'DONE') {
            setMissions(missions.map(m => m.id === id ? { ...m, status: 'DONE' } : m));
            setXp(prev => prev + mission.xpReward);
            setShowConfetti(true); // Trigger Confetti

            // Handle Streak
            const today = new Date().toDateString();
            const yesterDate = new Date();
            yesterDate.setDate(yesterDate.getDate() - 1);
            const yesterday = yesterDate.toDateString();

            if (lastActiveDate !== today) {
                if (lastActiveDate === yesterday) {
                    setStreak(prev => prev + 1);
                } else {
                    setStreak(1);
                }
                setLastActiveDate(today);
            }

            // Randomize AI message on completion too
            setTimeout(() => {
                setAiSuggestion(AI_SUGGESTIONS[Math.floor(Math.random() * AI_SUGGESTIONS.length)]);
            }, 1000);
        }
    };

    const getDifficultyColor = (d: Difficulty) => {
        switch (d) {
            case 'NOVATO': return { text: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', glow: 'shadow-emerald-500/20' };
            case 'PROFESIONAL': return { text: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10', glow: 'shadow-amber-500/20' };
            case 'EXPERTO': return { text: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-500/10', glow: 'shadow-rose-500/20' };
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 h-full flex flex-col relative pb-20 overflow-hidden">

            {/* GLOBAL EFFECTS: Neon Confetti Flash */}
            {showConfetti && (
                <div className="fixed inset-0 z-[200] pointer-events-none flex items-center justify-center">
                    <div className="absolute inset-0 bg-emerald-500/10 animate-pulse" /> {/* Screen Flash */}
                    {/* CSS-based simple particles */}
                    <div className="absolute top-1/3 left-1/4 w-3 h-3 bg-yellow-400 rounded-full animate-bounce delay-75 duration-700 blur-[1px]" />
                    <div className="absolute top-10 left-3/4 w-4 h-4 bg-pink-500 rounded-full animate-ping duration-1000 blur-[2px]" />
                    <div className="absolute bottom-1/4 right-1/4 w-2 h-2 bg-blue-400 rounded-full animate-bounce duration-500" />
                    <div className="absolute top-1/2 left-1/2 -ml-32 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl animate-ping" />
                    <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-emerald-400 animate-in fade-in zoom-in duration-500 drop-shadow-[0_0_35px_rgba(250,204,21,0.6)] z-50 text-center">
                        ¡MISIÓN CUMPLIDA!
                        <div className="text-xl text-white font-mono mt-4 font-normal tracking-widest">+XP GANADA</div>
                    </div>
                </div>
            )}

            {/* Header / Command Center */}
            <div className="flex flex-col xl:flex-row justify-between items-end border-b border-white/5 pb-6 gap-6">
                <div className="w-full xl:w-auto">
                    <div className="flex items-center gap-2 mb-2">
                        <Shield className="text-brand-primary" size={24} />
                        <h1 className="text-3xl font-bold text-white tracking-tight">Centro de Mando</h1>
                    </div>

                    {/* AI HANDLER SECTION */}
                    <div className="flex items-start gap-3 mt-4 bg-white/5 border border-white/10 rounded-xl p-3 max-w-xl backdrop-blur-md hover:bg-white/10 transition-colors cursor-help">
                        <div className="bg-brand-primary/20 p-2 rounded-lg border border-brand-primary/30 relative">
                            <Bot size={20} className="text-brand-lightest" />
                            <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-brand-primary uppercase mb-1 flex items-center gap-1">
                                <Sparkles size={10} /> IA Táctica
                            </p>
                            <p className="text-xs text-slate-300 leading-relaxed font-mono">
                                <span className="text-emerald-500 mr-2">{">"}</span>
                                {aiSuggestion}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 self-start xl:self-end flex-wrap">
                    {/* STREAK WIDGET (Fire) */}
                    <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full border border-orange-500/20 bg-orange-500/5 ${streak > 0 ? 'animate-pulse shadow-[0_0_15px_-3px_rgba(249,115,22,0.3)]' : ''}`}>
                        <Flame
                            size={20}
                            className={`${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-600'} transition-all duration-500`}
                        />
                        <div className="flex flex-col leading-none">
                            <span className="text-[10px] uppercase font-bold text-slate-500">Racha</span>
                            <span className={`text-sm font-bold ${streak > 0 ? 'text-white' : 'text-slate-600'}`}>
                                {streak} Días
                            </span>
                        </div>
                    </div>

                    {/* XP Widget (Dynamic) */}
                    <div className="hidden md:flex items-center gap-3 bg-white/5 rounded-full px-5 py-2 border border-white/10 relative overflow-hidden group">
                        {/* Glow Effect */}
                        <div className="absolute inset-0 bg-brand-primary/5 group-hover:bg-brand-primary/10 transition-colors" />

                        <div className="text-right relative z-10">
                            <p className="text-[10px] text-slate-400 uppercase font-bold">Rango Actual</p>
                            <p className="text-sm font-bold text-brand-primary">{currentLevelInfo.rank}</p>
                        </div>
                        <div className="h-8 w-px bg-white/10 relative z-10" />
                        <div className="text-right w-32 relative z-10">
                            <div className="flex justify-between text-[10px] uppercase font-bold text-slate-400 mb-1">
                                <span>Nvl {currentLevelInfo.level}</span>
                                <span>{xp} / {nextLevelInfo.threshold} xp</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-brand-primary to-emerald-400 transition-all duration-1000 ease-out"
                                    style={{ width: `${Math.min(100, Math.max(0, ((xp - currentLevelInfo.threshold) / (nextLevelInfo.threshold - currentLevelInfo.threshold)) * 100))}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-gradient-to-r from-brand-primary to-emerald-500 hover:brightness-110 text-brand-darkest px-6 py-2 rounded-xl font-bold shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)] transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                    >
                        <Plus size={18} strokeWidth={3} /> Nuevo Contrato
                    </button>
                </div>
            </div>

            {/* BOUNTY BOARD GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {/* ACTIVE MISSIONS */}
                {missions.filter(m => m.status !== 'DONE').map((mission) => {
                    const diffColors = getDifficultyColor(mission.difficulty);
                    const completedSubs = mission.subtasks.filter(s => s.completed).length;
                    const totalSubs = mission.subtasks.length;
                    const percent = totalSubs > 0 ? (completedSubs / totalSubs) * 100 : 0;

                    return (
                        <div
                            key={mission.id}
                            onClick={() => setSelectedMission(mission)}
                            className={`group relative bg-brand-darkest/40 backdrop-blur-xl border ${diffColors.border} rounded-2xl p-0 overflow-hidden hover:transform hover:scale-[1.02] transition-all duration-300 cursor-pointer shadow-xl ${diffColors.glow}`}
                        >
                            {/* Header Gradient */}
                            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-${diffColors.text.split('-')[1]}-500 to-transparent opacity-50`} />

                            <div className="p-5 flex flex-col h-full relative z-10">
                                {/* Top Badges */}
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-black/20 border border-white/5 ${diffColors.text}`}>
                                        {mission.difficulty}
                                    </span>
                                    <div className="flex items-center gap-1 text-slate-500 group-hover:text-white transition-colors">
                                        {mission.cashReward && <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">{mission.cashReward}</span>}
                                    </div>
                                </div>

                                {/* Title */}
                                <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-brand-primary transition-colors">
                                    {mission.title}
                                </h3>

                                {/* Visual Progress */}
                                <div className="mt-auto space-y-3">
                                    {totalSubs > 0 && (
                                        <div className="space-y-1">
                                            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                                                <span>PROGRESO</span>
                                                <span>{Math.round(percent)}%</span>
                                            </div>
                                            <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full transition-all duration-500 ${diffColors.bg.replace('/10', '')}`}
                                                    style={{ width: `${percent}%`, backgroundColor: 'currentColor' }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 text-yellow-400">
                                            <Trophy size={14} />
                                            <span className="text-xs font-bold font-mono">{mission.xpReward} XP</span>
                                        </div>
                                        <button
                                            onClick={(e) => markComplete(e, mission.id)}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/10 hover:bg-emerald-500 hover:text-white p-1.5 rounded-lg text-slate-400"
                                            title="Completar Misión"
                                        >
                                            <CheckSquare size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative Background Elements */}
                            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-3xl pointer-events-none group-hover:bg-brand-primary/10 transition-colors" />
                        </div>
                    );
                })}

                {/* ADD NEW CARD PLACEHOLDER */}
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="group flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl p-6 hover:border-brand-primary/50 hover:bg-brand-primary/5 transition-all min-h-[200px]"
                >
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-brand-primary group-hover:scale-110 transition-all mb-3">
                        <Plus size={24} />
                    </div>
                    <span className="text-sm font-bold text-slate-500 group-hover:text-white">Crear Contrato</span>
                </button>
            </div>

            {/* COMPLETED SECTION */}
            {missions.some(m => m.status === 'DONE') && (
                <div className="mt-12 opacity-60 hover:opacity-100 transition-opacity">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <CheckSquare size={16} /> Contratos Completados
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {missions.filter(m => m.status === 'DONE').map(m => (
                            <div key={m.id} className="bg-black/20 border border-white/5 rounded-xl p-4 flex items-center justify-between grayscale hover:grayscale-0 transition-all">
                                <div>
                                    <p className="text-slate-400 text-sm font-bold line-through">{m.title}</p>
                                    <p className="text-[10px] text-slate-600 font-mono">+{m.xpReward} XP GANADOS</p>
                                </div>
                                <button onClick={(e) => deleteMission(e, m.id)} className="text-slate-600 hover:text-rose-500"><Trash2 size={16} /></button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* CREATE MODAL */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-[#0f172a] border border-slate-700 rounded-3xl p-8 w-full max-w-md shadow-2xl relative">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-white">Nuevo Contrato</h2>
                            <button onClick={() => setIsCreateModalOpen(false)}><X className="text-slate-400 hover:text-white" /></button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Objetivo de la Misión</label>
                                <input
                                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white mt-1 focus:border-brand-primary outline-none"
                                    placeholder="ej: Escalar Anuncios"
                                    value={newTitle}
                                    onChange={e => setNewTitle(e.target.value)}
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Nivel de Dificultad</label>
                                <div className="grid grid-cols-3 gap-3 mt-1">
                                    {(['NOVATO', 'PROFESIONAL', 'EXPERTO'] as Difficulty[]).map(level => (
                                        <button
                                            key={level}
                                            onClick={() => setNewDifficulty(level)}
                                            className={`py-2 rounded-lg text-[10px] font-bold border transition-all ${newDifficulty === level ? getDifficultyColor(level).text + ' ' + getDifficultyColor(level).bg + ' ' + getDifficultyColor(level).border : 'border-slate-800 text-slate-500 hover:bg-white/5'}`}
                                        >
                                            {level}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Lista Táctica</label>
                                <textarea
                                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white mt-1 focus:border-brand-primary outline-none min-h-[100px] text-sm"
                                    placeholder="- Paso 1&#10;- Paso 2"
                                    value={newSubtasksRaw}
                                    onChange={e => setNewSubtasksRaw(e.target.value)}
                                />
                            </div>

                            <button
                                onClick={addMission}
                                className="w-full bg-brand-primary text-brand-darkest font-bold py-4 rounded-xl hover:brightness-110 transition-all shadow-lg shadow-brand-primary/20"
                            >
                                Publicar Contrato
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DETAIL MODAL */}
            {selectedMission && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-[#0f172a] border border-white/10 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                        {/* Header */}
                        <div className="p-8 border-b border-white/5 relative bg-gradient-to-b from-white/5 to-transparent">
                            <div className="flex justify-between items-start">
                                <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded bg-black/40 border ${getDifficultyColor(selectedMission.difficulty).text} ${getDifficultyColor(selectedMission.difficulty).border}`}>
                                    CLASE {selectedMission.difficulty}
                                </span>
                                <button onClick={() => setSelectedMission(null)}><X className="text-slate-400 hover:text-white" /></button>
                            </div>
                            <h2 className="text-3xl font-bold text-white mt-4">{selectedMission.title}</h2>
                            <div className="flex items-center gap-4 mt-4">
                                <div className="flex items-center gap-2 text-yellow-400 bg-yellow-400/10 px-3 py-1 rounded-full border border-yellow-400/20">
                                    <Trophy size={14} />
                                    <span className="text-xs font-bold">{selectedMission.xpReward} XP</span>
                                </div>
                                {selectedMission.cashReward && (
                                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
                                        <Target size={14} />
                                        <span className="text-xs font-bold">{selectedMission.cashReward}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Body */}
                        <div className="p-8 overflow-y-auto custom-scrollbar">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Lista de Misión</h3>
                            <div className="space-y-3">
                                {selectedMission.subtasks.length === 0 && <p className="text-slate-600 italic">No hay subtareas definidas.</p>}
                                {selectedMission.subtasks.map(sub => (
                                    <div
                                        key={sub.id}
                                        onClick={() => toggleSubtask(selectedMission.id, sub.id)}
                                        className={`p-4 rounded-xl border flex items-center gap-4 cursor-pointer transition-all ${sub.completed ? 'bg-emerald-900/10 border-emerald-500/30' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                                    >
                                        <div className={`w-6 h-6 rounded flex items-center justify-center border transition-colors ${sub.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-600'}`}>
                                            {sub.completed && <CheckSquare size={14} />}
                                        </div>
                                        <span className={`text-sm ${sub.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{sub.text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-white/5 bg-black/20 flex justify-end gap-3">
                            <button onClick={(e) => deleteMission(e, selectedMission.id)} className="px-4 py-2 text-rose-400 hover:bg-rose-500/10 rounded-lg text-sm font-bold transition-colors">Abortar Misión</button>
                            <button onClick={() => setSelectedMission(null)} className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-bold transition-colors">Cerrar</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
