'use client';

import React, { useState, useEffect } from 'react';
import { HomeView } from '@/components/HomeView';
import { TasksView } from '@/components/TasksView';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { DailyControlView } from '@/components/DailyControlView';
import { CalculatorView, SavedScenario } from '@/components/CalculatorView';
import { TopBar } from '@/components/TopBar';
import { LoginPage } from '@/components/LoginPage';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { SettingsView } from '@/components/SettingsView';
import {
  LayoutDashboard, Calculator, BarChart3, Zap, Settings, History,
  ChevronLeft, Sparkles, ClipboardList
} from 'lucide-react';

export default function Home() {
  // Navigation & UI State
  const [currentView, setCurrentView] = useState('home');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [calcHistory, setCalcHistory] = useState<SavedScenario[]>([]);

  // Load calculator history
  useEffect(() => {
    const saved = localStorage.getItem('calc_history');
    if (saved) {
      try { setCalcHistory(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  // Hydration fix + Auth check
  useEffect(() => {
    setMounted(true);
    const auth = localStorage.getItem('gtake-auth');
    if (auth === 'true') setIsAuthenticated(true);
  }, []);

  if (!mounted) return null;

  // Show Login if not authenticated
  if (!isAuthenticated) {
    return <LoginPage onLogin={() => setIsAuthenticated(true)} />;
  }

  // Navigation Button Component
  const NavBtn = ({ id, icon, label }: { id: string; icon: React.ReactNode; label: string }) => (
    <button
      onClick={() => setCurrentView(id)}
      className={`
                relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group w-full
                ${currentView === id
          ? 'bg-white/10 text-white border-l-2 border-l-brand-primary shadow-[inset_0_0_20px_rgba(82,43,91,0.2)]'
          : 'text-slate-400 hover:bg-white/5 hover:text-white border-l-2 border-l-transparent'}
                ${!isSidebarOpen && 'justify-center border-l-0'}
            `}
    >
      <span className={`flex-shrink-0 transition-colors ${currentView === id ? 'text-brand-primary' : ''}`}>{icon}</span>
      <span className={`
                font-medium text-sm whitespace-nowrap transition-all duration-300
                ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden'}
            `}>
        {label}
      </span>
      {/* Tooltip when collapsed */}
      {!isSidebarOpen && (
        <div className="absolute left-16 bg-[#1a1625] text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap border border-white/10 shadow-xl">
          {label}
        </div>
      )}
    </button>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden font-sans antialiased bg-[url('/images/fondo3.jpg')] bg-cover bg-center bg-no-repeat">

      {/* --- SIDEBAR DINÁMICO (Elegant Dark Glass) --- */}
      <aside className={`
                fixed top-4 left-4 bottom-4 z-40
                flex flex-col py-6 transition-all duration-300 ease-in-out
                rounded-[24px] border border-white/10
                backdrop-blur-2xl bg-[#0d0b14]/95
                shadow-[0_8px_32px_0_rgba(0,0,0,0.5),inset_0_1px_0_0_rgba(255,255,255,0.05)]
                ${isSidebarOpen ? 'w-64 px-4' : 'w-20 px-2'}
            `}>
        {/* Header + Toggle */}
        <div className={`flex items-center mb-8 ${isSidebarOpen ? 'justify-between px-2' : 'justify-center'}`}>
          {isSidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-primary/30">G</div>
              <div>
                <span className="font-bold text-white text-base tracking-tight block">G.Take</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">E-commerce</span>
              </div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            {isSidebarOpen
              ? <ChevronLeft size={20} />
              : <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white font-bold text-lg">G</div>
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
        <div className="pt-4 border-t border-white/5 space-y-1">
          <button
            onClick={() => setIsHistoryOpen(true)}
            className={`
                            flex items-center gap-3 p-3 rounded-xl transition-all text-slate-400 hover:bg-white/5 hover:text-white w-full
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
                ${isSidebarOpen ? 'ml-64' : 'ml-20'}
            `}>
        {/* TOP BAR GLOBAL */}
        <TopBar isSidebarOpen={isSidebarOpen} onLogout={() => setIsAuthenticated(false)} />

        {/* CONTENIDO PRINCIPAL SCROLLABLE */}
        <div className="p-8 lg:p-12 pt-28 lg:pt-28 relative z-10 max-w-[1600px] mx-auto">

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
            <CalculatorView
              isHistoryOpen={isHistoryOpen}
              setIsHistoryOpen={setIsHistoryOpen}
              history={calcHistory}
              setHistory={setCalcHistory}
            />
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
            <SettingsView />
          )}

        </div>
      </main>

      {/* Global History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onLoad={(data) => {
          // Navigate to calculator and load scenario
          setCurrentView('calculator');
        }}
        history={calcHistory}
        onSave={(name) => {
          // This will be handled in CalculatorView
        }}
        onDelete={(id) => {
          const updated = calcHistory.filter(s => s.id !== id);
          setCalcHistory(updated);
          localStorage.setItem('calc_history', JSON.stringify(updated));
        }}
        onClearAll={() => {
          // Clear all app data
          localStorage.removeItem('calc_history');
          localStorage.removeItem('daily_control_history');
          localStorage.removeItem('ecommerce-user-xp');
          localStorage.removeItem('ecommerce-user-streak');
          localStorage.removeItem('ecommerce-missions-v1');
          setCalcHistory([]);
          setIsHistoryOpen(false);
          // Force page reload to reset all component states
          window.location.reload();
        }}
      />
    </div>
  );
}
