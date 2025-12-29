import React, { useState, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CheckSquare, Square, ArrowRight } from 'lucide-react';

interface SubTask {
    id: string;
    text: string;
    completed: boolean;
}

interface Task {
    id: number;
    title: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    status: 'TODO' | 'IN_PROGRESS' | 'DONE';
    assigneeColor?: string;
    subtasks: SubTask[];
}

export function HighPriorityTasksCard() {
    const [highPriorityTasks, setHighPriorityTasks] = useState<Task[]>([]);

    useEffect(() => {
        const loadTasks = () => {
            const saved = localStorage.getItem('ecommerce-tasks-v2');
            if (saved) {
                try {
                    const allTasks: Task[] = JSON.parse(saved);
                    // Filter for HIGH priority tasks
                    // Sort order: TODO first, then IN_PROGRESS, then DONE
                    const filtered = allTasks.filter(t => t.priority === 'HIGH');

                    const statusOrder = { 'TODO': 0, 'IN_PROGRESS': 1, 'DONE': 2 };

                    filtered.sort((a, b) => {
                        return statusOrder[a.status] - statusOrder[b.status];
                    });

                    setHighPriorityTasks(filtered);
                } catch (e) {
                    console.error("Failed to parse tasks for High Priority Card", e);
                }
            }
        };

        loadTasks();

        // Optional: Listen for storage events if we want cross-tab sync, 
        // but typically for single-page nav in same tab, we might need a context or 
        // just rely on remount if HomeView unmounts/remounts. 
        // Since HomeView creates this component fresh each time it renders, 
        // it should pick up latest localStorage state when navigation happens.

        // However, if we change data in TasksView and immediately switch tabs 
        // without a hard reload, this component needs to remount to see it.
        // The default navigation in this app (rendering a different component) 
        // will cause unmount/mount cycles, so useEffect runs again.

    }, []);

    return (
        <div className="h-full w-full p-8 rounded-[30px] bg-brand-darkest/60 backdrop-blur-2xl border border-brand-light/10 relative overflow-hidden flex flex-col shadow-xl shadow-black/20 ring-1 ring-white/5 group hover:border-brand-primary/30 transition-all duration-500">
            {/* Background Glow */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-primary/5 rounded-full blur-[80px] pointer-events-none" />
            <div className="flex items-center justify-between mb-8 relative z-10">
                <h2 className="text-[10px] uppercase font-bold text-brand-light/60 tracking-[0.2em]">Prioridad Alta</h2>
                <button className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-light hover:text-white transition-colors border border-brand-accent/20">
                    +
                </button>
            </div>

            <div className="space-y-4 relative z-10">
                {highPriorityTasks.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm italic border-2 border-dashed border-white/5 rounded-2xl">
                        No hay misiones de alta prioridad.
                    </div>
                ) : (
                    highPriorityTasks.slice(0, 5).map((task) => (
                        <div
                            key={task.id}
                            className="group/item flex items-center gap-4 p-4 rounded-2xl hover:bg-brand-primary/10 transition-all border border-transparent hover:border-brand-primary/20 cursor-pointer bg-brand-dark/40 backdrop-blur-md relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/0 via-brand-primary/5 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity pointer-events-none" />
                            <div className={cn(
                                "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                task.status === 'DONE' ? "bg-emerald-500 border-emerald-500" : "border-slate-600 group-hover:border-slate-400"
                            )}>
                                {task.status === 'DONE' && <span className="text-white text-sm font-bold">✓</span>}
                            </div>
                            <span className={cn(
                                "text-lg font-medium transition-all truncate flex-1",
                                task.status === 'DONE' ? "text-slate-500 line-through" : "text-slate-200 group-hover:text-white"
                            )}>
                                {task.title}
                            </span>

                            {/* Priority Badge */}
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[9px] font-bold text-rose-400 uppercase tracking-widest border border-rose-500/20 px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 shadow-[0_0_10px_-4px_rgba(244,63,94,0.5)]">
                                {task.priority}
                            </span>
                        </div>
                    ))
                )}
            </div>

            {/* Background Gradient similar to TasksView */}
            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-transparent to-slate-900/50 pointer-events-none" />
        </div>
    );
}
