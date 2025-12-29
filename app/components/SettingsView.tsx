'use client';
import React, { useState, useRef } from 'react';
import { Download, Upload, Shield, Database, CheckCircle, AlertTriangle, Trash2, RefreshCw } from 'lucide-react';

export function SettingsView() {
    const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [importMessage, setImportMessage] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // All localStorage keys used by the app
    const DATA_KEYS = [
        'calc_history',
        'daily_control_history',
        'ecommerce-user-xp',
        'ecommerce-user-streak',
        'ecommerce-missions-v1',
        'gtake-auth'
    ];

    const handleExport = () => {
        try {
            const exportData: Record<string, any> = {
                exportDate: new Date().toISOString(),
                version: '1.0',
                data: {}
            };

            DATA_KEYS.forEach(key => {
                const value = localStorage.getItem(key);
                if (value) {
                    try {
                        exportData.data[key] = JSON.parse(value);
                    } catch {
                        exportData.data[key] = value;
                    }
                }
            });

            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const date = new Date().toISOString().split('T')[0];
            a.href = url;
            a.download = `gtake-backup-${date}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            setExportStatus('success');
            setTimeout(() => setExportStatus('idle'), 3000);
        } catch (error) {
            console.error('Export failed:', error);
            setExportStatus('error');
            setTimeout(() => setExportStatus('idle'), 3000);
        }
    };

    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target?.result as string;
                const importData = JSON.parse(content);

                if (!importData.data || !importData.version) {
                    throw new Error('Formato de archivo inválido');
                }

                // Import each key
                let importedCount = 0;
                Object.entries(importData.data).forEach(([key, value]) => {
                    if (DATA_KEYS.includes(key)) {
                        localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
                        importedCount++;
                    }
                });

                setImportMessage(`${importedCount} conjuntos de datos restaurados`);
                setImportStatus('success');

                // Reload page after 2 seconds to apply changes
                setTimeout(() => {
                    window.location.reload();
                }, 2000);

            } catch (error: any) {
                console.error('Import failed:', error);
                setImportMessage(error.message || 'Error al importar');
                setImportStatus('error');
                setTimeout(() => setImportStatus('idle'), 3000);
            }
        };
        reader.readAsText(file);

        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Calculate storage usage
    const getStorageInfo = () => {
        let totalSize = 0;
        let itemCount = 0;
        DATA_KEYS.forEach(key => {
            const value = localStorage.getItem(key);
            if (value) {
                totalSize += value.length * 2; // UTF-16 = 2 bytes per char
                itemCount++;
            }
        });
        return {
            size: (totalSize / 1024).toFixed(2),
            items: itemCount
        };
    };

    const storageInfo = getStorageInfo();

    return (
        <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white mb-2">Ajustes</h1>
                <p className="text-slate-500 text-sm">Gestiona tus datos y configuración</p>
            </div>

            {/* Storage Info Card */}
            <div className="bg-[#151925]/50 border border-white/5 rounded-2xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <Database size={20} className="text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-white font-semibold">Almacenamiento Local</h3>
                        <p className="text-slate-500 text-xs">Datos guardados en tu navegador</p>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 rounded-xl p-4">
                        <p className="text-2xl font-bold text-white">{storageInfo.size} KB</p>
                        <p className="text-slate-500 text-xs">Tamaño total</p>
                    </div>
                    <div className="bg-white/5 rounded-xl p-4">
                        <p className="text-2xl font-bold text-white">{storageInfo.items}</p>
                        <p className="text-slate-500 text-xs">Conjuntos de datos</p>
                    </div>
                </div>
            </div>

            {/* Export Section */}
            <div className="bg-[#151925]/50 border border-white/5 rounded-2xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                        <Download size={20} className="text-emerald-400" />
                    </div>
                    <div>
                        <h3 className="text-white font-semibold">Exportar Datos</h3>
                        <p className="text-slate-500 text-xs">Descarga un backup de todos tus datos</p>
                    </div>
                </div>
                <p className="text-slate-400 text-sm mb-4">
                    Crea una copia de seguridad de tu historial, misiones, XP y configuración.
                    Recomendado antes de actualizar la app.
                </p>
                <button
                    onClick={handleExport}
                    disabled={exportStatus !== 'idle'}
                    className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all
                        ${exportStatus === 'success'
                            ? 'bg-emerald-500 text-white'
                            : exportStatus === 'error'
                                ? 'bg-rose-500 text-white'
                                : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30'}`}
                >
                    {exportStatus === 'success' ? (
                        <><CheckCircle size={18} /> ¡Descargado!</>
                    ) : exportStatus === 'error' ? (
                        <><AlertTriangle size={18} /> Error al exportar</>
                    ) : (
                        <><Download size={18} /> Descargar Backup (.json)</>
                    )}
                </button>
            </div>

            {/* Import Section */}
            <div className="bg-[#151925]/50 border border-white/5 rounded-2xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                        <Upload size={20} className="text-purple-400" />
                    </div>
                    <div>
                        <h3 className="text-white font-semibold">Importar Datos</h3>
                        <p className="text-slate-500 text-xs">Restaura datos desde un backup</p>
                    </div>
                </div>
                <p className="text-slate-400 text-sm mb-4">
                    Sube un archivo de backup previamente exportado.
                    <span className="text-amber-400"> Esto reemplazará tus datos actuales.</span>
                </p>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                    id="import-file"
                />
                <label
                    htmlFor="import-file"
                    className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer
                        ${importStatus === 'success'
                            ? 'bg-purple-500 text-white'
                            : importStatus === 'error'
                                ? 'bg-rose-500 text-white'
                                : 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 border border-purple-500/30'}`}
                >
                    {importStatus === 'success' ? (
                        <><CheckCircle size={18} /> {importMessage}</>
                    ) : importStatus === 'error' ? (
                        <><AlertTriangle size={18} /> {importMessage}</>
                    ) : (
                        <><Upload size={18} /> Seleccionar Archivo de Backup</>
                    )}
                </label>
            </div>

            {/* Data Security Note */}
            <div className="bg-slate-800/30 border border-slate-700/30 rounded-2xl p-6">
                <div className="flex items-start gap-3">
                    <Shield size={20} className="text-slate-500 mt-0.5" />
                    <div>
                        <h4 className="text-slate-300 font-medium mb-1">Sobre tus datos</h4>
                        <p className="text-slate-500 text-xs leading-relaxed">
                            Todos tus datos se almacenan localmente en tu navegador (localStorage).
                            No se envían a ningún servidor. Los backups se guardan como archivos JSON
                            que puedes abrir con cualquier editor de texto.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
