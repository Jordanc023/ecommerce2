import React, { useState } from 'react';
import { X, Save, Trash2, ChevronRight, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SavedScenario } from '@/app/page';

interface HistoryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onLoad: (data: any) => void;
    // New props
    history: any[]; // simpler type for now
    onSave: (name: string) => void;
    onDelete: (id: string) => void;
}

export function HistoryDrawer({ isOpen, onClose, onLoad, history, onSave, onDelete }: HistoryDrawerProps) {
    const [newName, setNewName] = useState('');

    const handleSave = () => {
        if (!newName.trim()) return;
        onSave(newName);
        setNewName('');
    };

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
            <div className={`fixed top-0 right-0 h-full w-96 bg-slate-900/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-[100] transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="h-full flex flex-col p-6">

                    {/* Header */}
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Save className="text-orange-400" size={20} />
                            Historial
                        </h2>
                        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Save New */}
                    <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5 mb-6 space-y-3">
                        <label className="text-xs uppercase font-bold text-slate-500">Guardar config actual</label>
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

                    {/* List */}
                    <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                        {history.length === 0 ? (
                            <div className="text-center py-10 opacity-50">
                                <History size={48} className="mx-auto mb-3 text-slate-600" />
                                <p className="text-slate-500 text-sm">No hay escenarios guardados</p>
                            </div>
                        ) : (
                            history.map(sc => (
                                <div key={sc.id} className="bg-slate-800/30 hover:bg-slate-800/50 border border-white/5 rounded-xl p-3 transition-colors group">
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
                            ))
                        )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/5 text-center text-[10px] text-slate-600">
                        Almacenado localmente en tu navegador
                    </div>
                </div>
            </div>
        </>
    );
}
