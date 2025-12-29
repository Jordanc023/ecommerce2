'use client';
import React, { useState, useEffect } from 'react';
import { Calendar, RefreshCw, Bell, Search, ChevronDown, User, Settings, LogOut, Award, X } from 'lucide-react';

interface TopBarProps {
    isSidebarOpen: boolean;
    onLogout?: () => void;
}

// XP Levels (Sync with HomeView)
const XP_LEVELS = [
    { threshold: 0, rank: 'Novato', level: 1 },
    { threshold: 500, rank: 'Aprendiz', level: 2 },
    { threshold: 1200, rank: 'Media Buyer', level: 3 },
    { threshold: 2500, rank: 'Estratega', level: 4 },
    { threshold: 5000, rank: 'Magnate', level: 5 },
    { threshold: 10000, rank: 'Leyenda', level: 6 },
];

export function TopBar({ isSidebarOpen, onLogout }: TopBarProps) {
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [profileOpen, setProfileOpen] = useState(false);
    const [userXp, setUserXp] = useState(0);

    // Load XP from localStorage
    useEffect(() => {
        const savedXP = localStorage.getItem('ecommerce-user-xp');
        if (savedXP) setUserXp(parseInt(savedXP, 10));
    }, []);

    // Derived user level
    const currentLevel = XP_LEVELS.slice().reverse().find(l => userXp >= l.threshold) || XP_LEVELS[0];
    const nextLevel = XP_LEVELS.find(l => l.threshold > userXp) || { threshold: userXp * 1.5, rank: 'Maestro', level: 7 };
    const xpProgress = Math.min(100, ((userXp - currentLevel.threshold) / (nextLevel.threshold - currentLevel.threshold)) * 100);

    return (
        <header className={`
            fixed top-4 right-8 z-30 transition-all duration-300 ease-in-out
            ${isSidebarOpen ? 'left-[280px]' : 'left-28'}
            h-16 flex items-center
            bg-transparent pointer-events-none
        `}>
            {/* Glass Container */}
            <div className="w-full h-full bg-brand-darkest/60 backdrop-blur-xl border border-brand-light/10 rounded-[20px] shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] ring-1 ring-white/5 flex items-center justify-between px-6 pointer-events-auto">

                {/* LEFT: Context & Status */}
                <div className="flex items-center gap-4">
                    {/* Date Selector (Mock) */}
                    <div className="hidden md:flex items-center gap-3">
                        <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5 group">
                            <Calendar size={14} className="text-brand-light group-hover:text-white transition-colors" />
                            <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">Hoy</span>
                            <ChevronDown size={12} className="text-slate-500" />
                        </button>
                    </div>

                    {/* Divider */}
                    <div className="hidden md:block h-4 w-[1px] bg-white/10" />

                    {/* GLOBAL SEARCH */}
                    <div className="relative">
                        {!searchOpen ? (
                            <button
                                onClick={() => setSearchOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5 group"
                            >
                                <Search size={14} className="text-slate-400 group-hover:text-white" />
                                <span className="hidden lg:block text-xs text-slate-500 group-hover:text-slate-300">Buscar...</span>
                                <kbd className="hidden lg:block text-[9px] text-slate-600 bg-white/5 px-1.5 py-0.5 rounded border border-white/10">⌘K</kbd>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2 bg-white/10 border border-brand-primary/30 rounded-lg px-3 py-1.5 shadow-[0_0_15px_-5px_rgba(82,43,91,0.5)]">
                                <Search size={14} className="text-brand-primary" />
                                <input
                                    autoFocus
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Buscar misiones, productos..."
                                    className="bg-transparent border-none outline-none text-xs text-white placeholder-slate-500 w-48"
                                />
                                <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }} className="text-slate-500 hover:text-white">
                                    <X size={12} />
                                </button>
                            </div>
                        )}

                        {/* Search Results Dropdown */}
                        {searchOpen && searchQuery.length > 0 && (
                            <div className="absolute top-full mt-2 left-0 w-72 bg-brand-darkest/95 backdrop-blur-xl border border-brand-light/20 rounded-xl p-3 shadow-2xl z-50">
                                <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Resultados</p>
                                <div className="space-y-1.5">
                                    <div className="p-2 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-colors flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-brand-primary/20 flex items-center justify-center text-brand-primary">
                                            <Award size={14} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-white font-medium">Misión: "{searchQuery}"</p>
                                            <p className="text-[10px] text-slate-500">Buscar en misiones</p>
                                        </div>
                                    </div>
                                    <div className="p-2 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-colors flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                                            <Calendar size={14} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-white font-medium">Día: "{searchQuery}"</p>
                                            <p className="text-[10px] text-slate-500">Buscar en registros</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* System Status */}
                    <div className="hidden lg:flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_currentColor] animate-pulse" />
                            API
                        </div>
                    </div>
                </div>



                {/* RIGHT: Actions */}
                <div className="flex items-center gap-3">
                    {/* Notifications */}
                    <button className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors relative">
                        <Bell size={18} />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-brand-darkest" />
                    </button>

                    {/* USER AVATAR WITH DROPDOWN */}
                    <div className="relative">
                        <button
                            onClick={() => setProfileOpen(!profileOpen)}
                            className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl transition-colors ${profileOpen ? 'bg-white/10 border-brand-primary/50' : 'bg-white/5 hover:bg-white/10 border-white/10'} border`}
                        >
                            {/* Avatar */}
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white font-bold text-sm shadow-lg">
                                J
                            </div>
                            {/* Level Badge */}
                            <div className="hidden md:block">
                                <p className="text-[10px] font-semibold text-white leading-none">Jordan</p>
                                <p className="text-[9px] text-brand-primary font-medium">Lv.{currentLevel.level} {currentLevel.rank}</p>
                            </div>
                            <ChevronDown size={12} className={`text-slate-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Profile Dropdown Menu */}
                        {profileOpen && (
                            <div className="absolute top-full right-0 mt-2 w-64 bg-brand-darkest/95 backdrop-blur-xl border border-brand-light/20 rounded-2xl p-4 shadow-2xl z-50">
                                {/* Header */}
                                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white font-bold text-xl shadow-lg">
                                        J
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-white">Jordan</p>
                                        <p className="text-xs text-brand-primary">{currentLevel.rank}</p>
                                    </div>
                                </div>

                                {/* XP Progress */}
                                <div className="mb-4">
                                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                        <span>Nivel {currentLevel.level}</span>
                                        <span>{userXp.toLocaleString()} / {nextLevel.threshold.toLocaleString()} XP</span>
                                    </div>
                                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-brand-primary to-brand-accent transition-all"
                                            style={{ width: `${xpProgress}%` }}
                                        />
                                    </div>
                                    <p className="text-[9px] text-slate-500 mt-1">
                                        {(nextLevel.threshold - userXp).toLocaleString()} XP para {nextLevel.rank}
                                    </p>
                                </div>

                                {/* Menu Items */}
                                <div className="space-y-1">
                                    <button className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group">
                                        <User size={16} className="text-slate-400 group-hover:text-white" />
                                        <span className="text-xs text-slate-300 group-hover:text-white">Mi Perfil</span>
                                    </button>
                                    <button className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group">
                                        <Award size={16} className="text-slate-400 group-hover:text-white" />
                                        <span className="text-xs text-slate-300 group-hover:text-white">Logros</span>
                                        <span className="ml-auto text-[9px] bg-brand-primary/20 text-brand-primary px-1.5 py-0.5 rounded">3 nuevos</span>
                                    </button>
                                    <button className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group">
                                        <Settings size={16} className="text-slate-400 group-hover:text-white" />
                                        <span className="text-xs text-slate-300 group-hover:text-white">Configuración</span>
                                    </button>
                                </div>

                                {/* Logout */}
                                <div className="mt-3 pt-3 border-t border-white/10">
                                    <button
                                        onClick={() => {
                                            localStorage.removeItem('gtake-auth');
                                            if (onLogout) onLogout();
                                        }}
                                        className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-rose-500/10 transition-colors text-left group"
                                    >
                                        <LogOut size={16} className="text-rose-400" />
                                        <span className="text-xs text-rose-400">Cerrar Sesión</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>


                </div>
            </div>
        </header>
    );
}
