'use client';
import React from 'react';

// Interfaces for props
interface HomeViewProps {
    onNavigate: (view: string) => void;
}

export function HomeView({ onNavigate }: HomeViewProps) {
    return (
        <div className="flex h-full w-full bg-transparent relative overflow-hidden">

{/* FONDO CREATIVO (Luces cálidas) */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#FB923C]/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#FACC15]/08 rounded-full blur-[120px]"></div>
                <div className="absolute top-[50%] left-[30%] w-[30%] h-[30%] bg-[#A3E635]/06 rounded-full blur-[100px]"></div>
            </div>

            {/* CONTENIDO PRINCIPAL (Z-Index superior para que flote sobre el fondo) */}
            <div className="flex-1 h-full overflow-y-auto p-8 relative z-10 custom-scrollbar">

                {/* Header: Saludo */}
                <header className="mb-8 flex justify-between items-end">
                    <div>
<h1 className="text-4xl font-bold text-white mb-2">
                            Make Things <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FB923C] to-[#FACC15]">Simple!</span>
                        </h1>
                        <p className="text-slate-400 text-sm">Management and planning in a simple and attractive style.</p>
                    </div>
                </header>

                {/* GRID MAESTRO: Tareas a la Izq (Grande) | Widgets a la Der (Pequeños) */}
                <div className="grid grid-cols-12 gap-8 pb-20">

                    {/* COLUMNA IZQUIERDA (8 Espacios) - Tareas */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                        {/* Tarjeta Grande de Tareas */}
                        <div className="bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-2xl border border-white/20 rounded-[40px] p-8 min-h-[500px] shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] relative overflow-hidden">
                            {/* Header de la tarjeta */}
                            <div className="flex gap-4 mb-8">
                                <span className="px-4 py-2 rounded-full bg-[#FB923C]/20 text-[#FED7AA] text-xs font-bold uppercase tracking-wider flex items-center gap-2 border border-white/10"><span className="w-2 h-2 bg-[#FB923C] rounded-full shadow-[0_0_10px_#FB923C]"></span> To Do</span>
                                <span className="px-4 py-2 rounded-full bg-white/5 text-slate-400 text-xs font-bold uppercase border border-white/5">Work ▾</span>
                            </div>

                            {/* Aquí va tu componente <TasksList /> */}
                            <div className="space-y-4">
                                {/* Tarea Ejemplo Estilo G.Take */}
<div className="p-6 rounded-[30px] bg-gradient-to-r from-[#FB923C]/20 to-[#FACC15]/20 border border-white/10 hover:border-[#FED7AA]/30 transition-all group cursor-pointer relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-[#FB923C] opacity-0 group-hover:opacity-100 transition-opacity" />

                                    <div className="flex justify-between mb-2">
                                        <span className="text-[#FB923C] text-xs font-bold">Today</span>
                                        <div className="flex gap-1"><span className="w-2 h-2 bg-white/20 rounded-full"></span><span className="w-2 h-2 bg-white/20 rounded-full"></span></div>
                                    </div>
                                    <h3 className="text-white text-lg font-medium mb-2 group-hover:text-[#FED7AA]">Lanzar Campaña "Collar Perro"</h3>
                                    <p className="text-slate-400 text-xs mb-4">Revisar creativos y configurar presupuesto...</p>
                                    <div className="w-full bg-slate-800/50 h-1.5 rounded-full overflow-hidden">
                                        <div className="bg-[#FB923C] h-full w-[70%] shadow-[0_0_10px_#FB923C]"></div>
                                    </div>
                                </div>

                                <div className="p-6 rounded-[30px] bg-white/5 border border-white/5 hover:border-white/10 transition-all group cursor-pointer relative overflow-hidden">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-slate-500 text-xs font-bold">Pending</span>
                                    </div>
                                    <h3 className="text-slate-300 text-lg font-medium mb-2">Contactar Proveedor</h3>
                                    <p className="text-slate-500 text-xs">Confirmar envío de nuevas unidades...</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* COLUMNA DERECHA (4 Espacios) - Notas y Launchpad */}
                    <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">

{/* WIDGET 1: NOTAS (Con Glow Cálido Intenso) */}
                        <div className="rounded-[40px] p-8 relative overflow-hidden border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] bg-gradient-to-br from-[#FB923C]/20 to-[#FACC15]/40 backdrop-blur-xl">
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-white font-bold text-lg">Today Note ✏️</h3>
                                    <button className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">✎</button>
                                </div>
                                <p className="text-[#FED7AA] text-sm leading-relaxed italic">
                                    "Escalar campaña si ROAS &gt; 3.0. No olvidar pagar al proveedor."
                                </p>
                            </div>
                        </div>

                        {/* WIDGET 2: LAUNCHPAD (Herramientas) */}
                        <div className="bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-2xl border border-white/20 rounded-[40px] p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-white font-bold">My Files / Tools</h3>
                                <button className="text-slate-500 hover:text-white">•••</button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
<a href="https://www.aliexpress.com" target="_blank" className="flex flex-col items-center justify-center p-4 rounded-3xl bg-white/5 hover:bg-[#FB923C]/20 hover:scale-105 transition-all group border border-white/5 hover:border-[#FB923C]/40">
                                    <span className="text-2xl mb-2 group-hover:scale-110 duration-300">🛍️</span>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase group-hover:text-[#FED7AA]">AliExpress</span>
                                </a>
                                <a href="https://www.facebook.com/ads/library" target="_blank" className="flex flex-col items-center justify-center p-4 rounded-3xl bg-white/5 hover:bg-[#FACC15]/20 hover:scale-105 transition-all group border border-white/5 hover:border-[#FACC15]/40">
                                    <span className="text-2xl mb-2 group-hover:scale-110 duration-300">📢</span>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase group-hover:text-[#FEF3C7]">Ads Lib</span>
                                </a>
                                <a href="https://dropi.co" target="_blank" className="flex flex-col items-center justify-center p-4 rounded-3xl bg-white/5 hover:bg-[#A3E635]/20 hover:scale-105 transition-all group border border-white/5 hover:border-[#A3E635]/40">
                                    <span className="text-2xl mb-2 group-hover:scale-110 duration-300">🚚</span>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase group-hover:text-[#ECFCCB]">Dropi</span>
                                </a>
                                <a href="https://www.canva.com" target="_blank" className="flex flex-col items-center justify-center p-4 rounded-3xl bg-white/5 hover:bg-[#EF4444]/20 hover:scale-105 transition-all group border border-white/5 hover:border-[#EF4444]/40">
                                    <span className="text-2xl mb-2 group-hover:scale-110 duration-300">🎨</span>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase group-hover:text-[#FECACA]">Canva</span>
                                </a>
                            </div>
                        </div>
                    </div> {/* Fin Columna Derecha */}
                </div> {/* Fin Grid */}
            </div>
        </div>
    );
}
