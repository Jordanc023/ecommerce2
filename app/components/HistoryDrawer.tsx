import React, { useState, useMemo } from 'react';
import { X, Save, Trash2, ChevronRight, History, AlertTriangle, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SavedScenario } from '@/components/CalculatorView';

interface HistoryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onLoad: (data: any) => void;
    history: any[];
    onSave: (name: string) => void;
    onDelete: (id: string) => void;
    onClearAll?: () => void;
}

export function HistoryDrawer({ isOpen, onClose, onLoad, history, onSave, onDelete, onClearAll }: HistoryDrawerProps) {
    const [newName, setNewName] = useState('');
    const [showConfirmClear, setShowConfirmClear] = useState(false);
    const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month' | 'all'>('all');
    const [specificDate, setSpecificDate] = useState('');

    const handleSave = () => {
        if (!newName.trim()) return;
        onSave(newName);
        setNewName('');
    };

    const handleClearAll = () => {
        if (onClearAll) {
            onClearAll();
            setShowConfirmClear(false);
        }
    };

    // Filter history by date
    const filteredHistory = useMemo(() => {
        if (!history || history.length === 0) return [];

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        return history.filter(item => {
            if (!item.date) return dateFilter === 'all';
            const itemDate = new Date(item.date);

            if (specificDate) {
                const targetDate = new Date(specificDate);
                return itemDate.toDateString() === targetDate.toDateString();
            }

            switch (dateFilter) {
                case 'today':
                    return itemDate >= today;
                case 'week':
                    const weekAgo = new Date(today);
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return itemDate >= weekAgo;
                case 'month':
                    const monthAgo = new Date(today);
                    monthAgo.setDate(monthAgo.getDate() - 30);
                    return itemDate >= monthAgo;
                default:
                    return true;
            }
        });
    }, [history, dateFilter, specificDate]);

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Drawer Panel */}
            <div className={`fixed top-0 right-0 h-full w-96 bg-brand-darkest/90 backdrop-blur-2xl border-l border-brand-light/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-[100] transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="h-full flex flex-col p-6 relative overflow-hidden">
                    {/* Background Glow */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 h-full flex flex-col">

                        {/* Header */}
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-xl font-bold text-brand-lightest flex items-center gap-2">
                                <Save className="text-brand-light" size={20} />
                                Historial
                            </h2>
                            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        {/* Save New */}
                        <div className="bg-brand-dark/40 p-4 rounded-xl border border-brand-light/10 mb-4 space-y-3 backdrop-blur-md shadow-lg shadow-black/10">
                            <label className="text-xs uppercase font-bold text-brand-light/60">Guardar config actual</label>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Nombre (ej: Producto Ganador 1)"
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    className="h-10 text-sm"
                                />
                                <Button onClick={handleSave} variant="sunset" className="px-3 h-10 flex items-center justify-center">
                                    <Save size={16} />
                                </Button>
                            </div>
                        </div>

                        {/* Date Filter */}
                        <div className="mb-4 space-y-3">
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                <Calendar size={14} />
                                <span className="font-medium">Filtrar por fecha</span>
                            </div>
                            <div className="flex gap-1.5 flex-wrap">
                                {[
                                    { key: 'today', label: 'Hoy' },
                                    { key: 'week', label: '7 Días' },
                                    { key: 'month', label: '30 Días' },
                                    { key: 'all', label: 'Todos' }
                                ].map(f => (
                                    <button
                                        key={f.key}
                                        onClick={() => { setDateFilter(f.key as any); setSpecificDate(''); }}
                                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all
                                            ${dateFilter === f.key && !specificDate
                                                ? 'bg-brand-primary text-white'
                                                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="date"
                                    value={specificDate}
                                    onChange={(e) => { setSpecificDate(e.target.value); setDateFilter('all'); }}
                                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-brand-primary [color-scheme:dark]"
                                />
                                {specificDate && (
                                    <button
                                        onClick={() => setSpecificDate('')}
                                        className="text-slate-400 hover:text-white text-xs"
                                    >
                                        Limpiar
                                    </button>
                                )}
                            </div>
                            <p className="text-[10px] text-slate-500">
                                {filteredHistory.length} de {history.length} escenarios
                            </p>
                        </div>

                        {/* List */}
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                            {history.length === 0 ? (
                                <div className="text-center py-10 opacity-50">
                                    <History size={48} className="mx-auto mb-3 text-slate-600" />
                                    <p className="text-slate-500 text-sm">No hay escenarios guardados</p>
                                </div>
                            ) : filteredHistory.length === 0 ? (
                                <div className="text-center py-10 opacity-50">
                                    <Calendar size={48} className="mx-auto mb-3 text-slate-600" />
                                    <p className="text-slate-500 text-sm">No hay escenarios en este período</p>
                                    <button
                                        onClick={() => { setDateFilter('all'); setSpecificDate(''); }}
                                        className="mt-2 text-brand-primary text-xs hover:underline"
                                    >
                                        Ver todos
                                    </button>
                                </div>
                            ) : (
                                filteredHistory.map(sc => (
                                    <div key={sc.id} className="bg-brand-dark/40 hover:bg-brand-primary/10 border border-brand-light/5 hover:border-brand-primary/30 rounded-xl p-3 transition-all group shadow-md hover:shadow-brand-primary/10 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/0 via-brand-primary/5 to-brand-accent/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <h3 className="font-bold text-slate-200 text-sm">{sc.name}</h3>
                                                    <span className="text-[10px] text-slate-500">{new Date(sc.date).toLocaleDateString()}</span>
                                                </div>
                                                <button
                                                    onClick={() => onDelete(sc.id)}
                                                    className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>

                                            {/* Comparison Tags */}
                                            <div className="flex gap-2 mb-3">
                                                <span className="bg-orange-500/10 text-orange-400 text-[10px] px-2 py-0.5 rounded">Margin: {(sc.data.params?.profitMargin * 100).toFixed(0)}%</span>
                                                <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2 py-0.5 rounded">CPA: ${sc.data.params?.cpa}</span>
                                            </div>

                                            <Button
                                                onClick={() => { onLoad(sc.data); onClose(); }}
                                                variant="secondary"
                                                className="w-full h-8 text-xs flex items-center justify-center gap-2"
                                            >
                                                Cargar Escenario <ChevronRight size={14} />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Clear All Section */}
                        <div className="mt-4 pt-4 border-t border-white/5">
                            {!showConfirmClear ? (
                                <button
                                    onClick={() => setShowConfirmClear(true)}
                                    className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 transition-colors text-xs font-medium"
                                >
                                    <Trash2 size={14} />
                                    Limpiar Todos los Datos
                                </button>
                            ) : (
                                <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 space-y-3">
                                    <div className="flex items-center gap-2 text-rose-400">
                                        <AlertTriangle size={16} />
                                        <span className="text-xs font-bold">¿Estás seguro?</span>
                                    </div>
                                    <p className="text-[10px] text-rose-300/70">
                                        Esto borrará TODO: historial de calculadora, registros diarios, datos del dashboard y analytics.
                                    </p>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setShowConfirmClear(false)}
                                            className="flex-1 py-2 rounded-lg bg-white/5 text-slate-300 hover:bg-white/10 text-xs transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={handleClearAll}
                                            className="flex-1 py-2 rounded-lg bg-rose-500 text-white hover:bg-rose-600 text-xs font-bold transition-colors"
                                        >
                                            Sí, Borrar Todo
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-white/5 text-center text-[10px] text-slate-600">
                            Almacenado localmente en tu navegador
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
