'use client';

import { useState } from 'react';
import { Sparkles, Copy, Check, Megaphone } from 'lucide-react';

export default function MarketingGenerator() {
    const [type, setType] = useState('tiktok');
    const [topic, setTopic] = useState('');
    const [result, setResult] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    // Lógica simulada (Aquí luego conectarás la API)
    const handleGenerate = () => {
        if (!topic) return;
        setLoading(true);

        // Simulación de respuesta
        setTimeout(() => {
            let content = '';
            if (type === 'tiktok') {
                content = `🎵 **TIKTOK SCRIPT**\n\n**Hook Visual:** (Texto en pantalla: "Deja de hacer esto si quieres ${topic}")\n**Problema:** "Mucha gente cree que ${topic} es difícil, pero..."\n**Solución:** Muestra cómo tu producto lo resuelve en 3 segundos.\n**CTA:** "Sígueme para parte 2."`;
            } else if (type === 'facebook') {
                content = `📘 **FACEBOOK AD (AIDA)**\n\n**Atención:** ¿Cansado de lidiar con ${topic}?\n**Interés:** Descubre la nueva forma de solucionarlo.\n**Deseo:** Imagina tener resultados en mitad de tiempo.\n**Acción:** 👉 [Clic Aquí para Oferta Especial]`;
            } else if (type === 'email') {
                content = `📧 **ASUNTO:** ¡No pierdas tu ${topic}!\n\nHola,\n\nVimos que dejaste algo especial en el carrito.\nTu ${topic} te está esperando, pero el stock vuela.\n\n[Recuperar Carrito Ahora]\n\nSaludos, El Equipo.`;
            }
            setResult(content);
            setLoading(false);
        }, 1500);
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(result);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="w-full h-full p-6 space-y-6">
            {/* Header de la Tarjeta */}
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
                    <Megaphone className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Generador de Marketing</h2>
                    <p className="text-gray-500 dark:text-gray-400">Crea contenido viral con IA en segundos</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Lado Izquierdo: Inputs */}
                <div className="space-y-4 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Tipo de Contenido
                        </label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full p-3 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        >
                            <option value="tiktok">🎵 Guion para TikTok (Hook Viral)</option>
                            <option value="facebook">📘 Copy para Facebook Ads (AIDA)</option>
                            <option value="email">📧 Email Recuperación de Carrito</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Sobre qué es tu producto/tema
                        </label>
                        <textarea
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Ej. Zapatillas de running ultra ligeras..."
                            className="w-full p-3 h-32 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none transition-all"
                        />
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={loading || !topic}
                        className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                    >
                        {loading ? (
                            <span className="animate-pulse">Generando...</span>
                        ) : (
                            <>
                                <Sparkles className="w-5 h-5" /> Generar Copy
                            </>
                        )}
                    </button>
                </div>

                {/* Lado Derecho: Resultado */}
                <div className="relative bg-gray-900 text-gray-100 p-6 rounded-2xl shadow-inner flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-mono uppercase text-gray-400 tracking-wider">Resultado Generado</span>
                        {result && (
                            <button
                                onClick={copyToClipboard}
                                className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
                                title="Copiar"
                            >
                                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                            </button>
                        )}
                    </div>

                    <div className="flex-1 font-mono text-sm leading-relaxed whitespace-pre-wrap text-gray-300 overflow-y-auto custom-scrollbar">
                        {result ? result : (
                            <span className="text-gray-600 italic">
                                El resultado de la IA aparecerá aquí...
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}