import React from 'react';
import { Calculator, BarChart3, Sparkles, History } from 'lucide-react';

interface SidebarProps {
    currentView: string;
    onNavigate: (view: string) => void;
    onToggleHistory: () => void;
}

export function Sidebar({ currentView, onNavigate, onToggleHistory }: SidebarProps) {
    return (
        <div className="fixed left-6 top-6 bottom-6 z-50 flex flex-col items-center gap-4 p-3 rounded-[30px] bg-slate-900/40 backdrop-blur-md border border-white/10 w-24 overflow-hidden shadow-2xl shadow-black/50 transition-all hover:bg-slate-900/50">

            {/* Logo / Brand */}
            <div
                onClick={() => onNavigate('home')}
                className="cursor-pointer w-14 h-14 shrink-0 rounded-[20px] bg-gradient-to-br from-orange-600 to-yellow-600 flex items-center justify-center shadow-[0_0_20px_-5px_rgba(251,146,60,0.5)] mb-6 hover:scale-105 transition-transform"
            >
                <span className="text-white font-bold text-2xl">G</span>
            </div>

            {/* Nav Items */}
            <div className="flex flex-col gap-6 w-full items-center">
                <NavButton
                    active={currentView === 'home'}
                    onClick={() => onNavigate('home')}
                    icon="🏠"
                    label="Home"
                />
                <NavButton
                    active={currentView === 'tasks'}
                    onClick={() => onNavigate('tasks')}
                    icon="☑️"
                    label="Tareas"
                />
                <NavButton
                    active={currentView === 'calculator'}
                    onClick={() => onNavigate('calculator')}
                    icon="🧮"
                    label="Calc"
                />
                <NavButton
                    active={currentView === 'analytics'}
                    onClick={() => onNavigate('analytics')}
                    icon={<BarChart3 size={20} />}
                    label="Data"
                />
                <NavButton
                    active={currentView === 'marketing'}
                    onClick={() => onNavigate('marketing')}
                    icon={<Sparkles size={20} />}
                    label="AI"
                />
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 w-full flex flex-col gap-3">
                <NavButton
                    active={false}
                    onClick={onToggleHistory}
                    icon={<History size={20} />}
                    label="Hist"
                />
            </div>

        </div>
    );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
    return (
        <button
            onClick={onClick}
            className={`
                group relative w-full aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300
                ${active
                    ? 'bg-white/10 text-orange-400 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] translate-x-1'
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                }
            `}
        >
            {icon}
            <span className="text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity absolute left-full ml-4 bg-black/80 px-2 py-1 rounded-md border border-white/10 z-50 pointer-events-none whitespace-nowrap">
                {label}
            </span>
        </button>
    );
}
