import React from "react";

interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    valueDisplay?: string;
    displayColor?: string;
}

export function Slider({ label, valueDisplay, displayColor = "text-orange-400", className = "", ...props }: SliderProps) {
    return (
        <div className="w-full">
            <div className="flex justify-between items-center mb-2">
                {label && <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">{label}</span>}
                {valueDisplay && <span className={`text-xs font-bold ${displayColor}`}>{valueDisplay}</span>}
            </div>
            <input
                type="range"
                className={`w-full appearance-none h-1.5 bg-slate-800 rounded-lg cursor-pointer accent-orange-500 ${className}`}
                {...props}
            />
        </div>
    );
}
