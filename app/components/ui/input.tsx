import React from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, label, ...props }, ref) => {
        return (
            <div className="space-y-1 w-full">
                {label && <label className="text-[10px] uppercase tracking-[0.15em] text-slate-400 font-bold mb-2 block pl-1">{label}</label>}
                <input
                    type={type}
                    className={cn(
                        "w-full bg-[#0B1121]/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-orange-500/50 outline-none transition-all placeholder:text-slate-600",
                        className
                    )}
                    ref={ref}
                    {...props}
                />
            </div>
        )
    }
)
Input.displayName = "Input"

export { Input }
