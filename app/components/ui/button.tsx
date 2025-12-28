import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost" | "danger" | "sunset" | "warm";
}

export function Button({ children, variant = "primary", className = "", ...props }: ButtonProps) {
    const base = "px-4 py-2 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none";

const variants = {
        primary: "bg-orange-500 hover:bg-orange-400 text-white shadow-lg shadow-orange-500/20",
        sunset: "bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-400 hover:to-yellow-400 text-white shadow-lg shadow-orange-500/20",
        warm: "bg-gradient-to-r from-yellow-500 to-lime-500 hover:from-yellow-400 hover:to-lime-400 text-white shadow-lg shadow-yellow-500/20",
        secondary: "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/5",
        ghost: "bg-transparent hover:bg-white/5 text-slate-400 hover:text-white",
        danger: "bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
    };

    return (
        <button className={`${base} ${variants[variant]} ${className}`} {...props}>
            {children}
        </button>
    );
}
