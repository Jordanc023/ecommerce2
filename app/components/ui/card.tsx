import React from "react";
import { cn } from "@/lib/utils";

export const Card = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn(
            "rounded-[28px] bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg overflow-hidden transition-all duration-300 hover:border-white/20 hover:bg-slate-900/50",
            className
        )}
        {...props}
    />
));

export function CardHeader({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return <div className={`mb-4 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return <h3 className={`text-lg font-bold text-white tracking-tight ${className}`}>{children}</h3>;
}

export function CardContent({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return <div className={className}>{children}</div>;
}
