'use client';
import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';

interface LoginPageProps {
    onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Demo credentials check
        if (email === 'admin@gtake.com' && password === '123456') {
            localStorage.setItem('gtake-auth', 'true');
            onLogin();
        } else if (email && password) {
            // Allow any credentials for demo
            localStorage.setItem('gtake-auth', 'true');
            onLogin();
        } else {
            setError('Por favor ingresa email y contraseña');
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen w-full bg-[#0d0b14] flex items-center justify-center p-8">
            {/* Main Container - Split Screen Card */}
            <div className="w-full max-w-5xl h-[600px] rounded-[32px] overflow-hidden shadow-2xl flex">

                {/* LEFT SIDE - Gradient Hero with Wallpaper */}
                <div
                    className="hidden lg:flex w-1/2 relative overflow-hidden bg-[url('/images/fondo3.jpg')] bg-cover bg-center"
                >
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/80 via-purple-600/60 to-brand-accent/70" />

                    {/* Blur Orbs */}
                    <div className="absolute top-20 left-20 w-40 h-40 bg-white/20 rounded-full blur-3xl" />
                    <div className="absolute bottom-40 right-10 w-60 h-60 bg-cyan-400/20 rounded-full blur-3xl" />
                    <div className="absolute top-1/2 left-1/3 w-32 h-32 bg-purple-400/30 rounded-full blur-2xl" />

                    {/* Content */}
                    <div className="relative z-10 flex flex-col justify-between p-10 h-full">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-2xl border border-white/20">
                                G
                            </div>
                        </div>

                        {/* Tagline */}
                        <div className="mb-10">
                            <p className="text-white/70 text-sm mb-3">Tu centro de mando</p>
                            <h1 className="text-4xl font-bold text-white leading-tight">
                                Gestiona tu<br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-white">
                                    E-commerce
                                </span><br />
                                como un pro
                            </h1>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDE - Login Form */}
                <div className="w-full lg:w-1/2 bg-[url('/images/fondo3.jpg')] bg-cover bg-center relative">
                    {/* Dark overlay for readability */}
                    <div className="absolute inset-0 bg-[#0d0b14]/85 backdrop-blur-sm" />

                    {/* Form Content */}
                    <div className="relative z-10 h-full flex flex-col justify-center px-10 lg:px-16">
                        {/* Mobile Logo */}
                        <div className="lg:hidden flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white font-bold text-lg">
                                G
                            </div>
                            <span className="font-bold text-white text-lg">G.Take</span>
                        </div>

                        {/* Header */}
                        <div className="mb-8">
                            <div className="w-10 h-10 rounded-xl bg-brand-primary/20 flex items-center justify-center text-brand-primary mb-4">
                                <Sparkles size={20} />
                            </div>
                            <h2 className="text-3xl font-bold text-white mb-2">Bienvenido</h2>
                            <p className="text-slate-400 text-sm">
                                Accede a tu dashboard de e-commerce y toma el control de tu negocio.
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Tu email
                                </label>
                                <div className="relative">
                                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="nombre@ejemplo.com"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 outline-none focus:border-brand-primary/50 focus:bg-white/10 transition-all"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Contraseña
                                </label>
                                <div className="relative">
                                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder-slate-500 outline-none focus:border-brand-primary/50 focus:bg-white/10 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-lg px-4 py-2">
                                    {error}
                                </p>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-gradient-to-r from-brand-primary to-brand-accent hover:from-brand-accent hover:to-brand-primary text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] disabled:opacity-70 shadow-lg shadow-brand-primary/30"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        Iniciar Sesión
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-6">
                            <div className="flex-1 h-px bg-white/10" />
                            <span className="text-slate-500 text-xs">o continúa con</span>
                            <div className="flex-1 h-px bg-white/10" />
                        </div>

                        {/* Social Login (Mock) */}
                        <div className="flex gap-3">
                            <button className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center">
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                            </button>
                            <button className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center text-white">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                                </svg>
                            </button>
                            <button className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center text-[#1877F2]">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                            </button>
                        </div>

                        {/* Footer */}
                        <p className="text-center text-slate-500 text-sm mt-6">
                            ¿No tienes cuenta? <span className="text-brand-primary hover:underline cursor-pointer">Regístrate</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
