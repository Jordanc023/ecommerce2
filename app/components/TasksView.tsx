import React, { useState, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Trash2, ArrowRight, ArrowLeft, Plus, X, ChevronRight, ChevronLeft, CheckSquare, Square } from 'lucide-react';

// 1. Interfaces & Types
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

const INITIAL_TASKS: Task[] = [
    {
        id: 1,
        title: 'Lanzar campaña TikTok "Escalado"',
        status: 'TODO',
        priority: 'HIGH',
        assigneeColor: 'bg-rose-500',
        subtasks: [
            { id: 's1', text: 'Crear 3 variaciones de video', completed: true },
            { id: 's2', text: 'Configurar CBO con $50/dia', completed: false },
            { id: 's3', text: 'Excluir compradores 30d', completed: false }
        ]
    },
    {
        id: 2,
        title: 'Revisar Creativos (CTR < 1%)',
        status: 'TODO',
        priority: 'MEDIUM',
        assigneeColor: 'bg-orange-500',
        subtasks: [
            { id: 's4', text: 'Descargar reporte de Ads Manager', completed: false },
            { id: 's5', text: 'Identificar peores 3 anuncios', completed: false }
        ]
    },
    {
        id: 3,
        title: 'Pagar Proveedor (Batch #504)',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        assigneeColor: 'bg-purple-500',
        subtasks: []
    },
];

export function TasksView() {
    const [tasks, setTasks] = useState<Task[]>([]);

    // Create Modal State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskPriority, setNewTaskPriority] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('MEDIUM');
    const [newTaskSubtasksRaw, setNewTaskSubtasksRaw] = useState(''); // Textarea content

    // Detail Modal State
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    // Load from Local Storage on Mount
    useEffect(() => {
        const saved = localStorage.getItem('ecommerce-tasks-v2'); // New key for v2 structure
        if (saved) {
            try {
                setTasks(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse tasks", e);
                setTasks(INITIAL_TASKS);
            }
        } else {
            setTasks(INITIAL_TASKS);
        }
    }, []);

    // Save to Local Storage on Change
    useEffect(() => {
        if (tasks.length > 0) {
            localStorage.setItem('ecommerce-tasks-v2', JSON.stringify(tasks));
        }
    }, [tasks]);

    const addTask = () => {
        if (!newTaskTitle.trim()) return;

        // Parse subtasks from textarea (one per line)
        const subtasksList: SubTask[] = newTaskSubtasksRaw.split('\n')
            .filter(line => line.trim().length > 0)
            .map(line => ({
                id: Date.now() + Math.random().toString(),
                text: line.trim(),
                completed: false
            }));

        const newTask: Task = {
            id: Date.now(),
            title: newTaskTitle,
            priority: newTaskPriority,
            status: 'TODO',
            assigneeColor: `bg-${['orange', 'purple', 'pink', 'yellow'][Math.floor(Math.random() * 4)]}-500`,
            subtasks: subtasksList
        };

        setTasks([...tasks, newTask]);
        setNewTaskTitle('');
        setNewTaskSubtasksRaw('');
        setIsCreateModalOpen(false);
    };

    const deleteTask = (e: React.MouseEvent, id: number) => {
        e.stopPropagation(); // Prevent opening detail modal
        setTasks(tasks.filter(t => t.id !== id));
        if (selectedTask?.id === id) setSelectedTask(null);
    };

    const moveTask = (e: React.MouseEvent, id: number, direction: 'next' | 'prev') => {
        e.stopPropagation(); // Prevent opening detail modal
        setTasks(tasks.map(t => {
            if (t.id === id) {
                const statusOrder: Task['status'][] = ['TODO', 'IN_PROGRESS', 'DONE'];
                const currentIndex = statusOrder.indexOf(t.status);
                let newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

                if (newIndex < 0) newIndex = 0;
                if (newIndex > 2) newIndex = 2;

                return { ...t, status: statusOrder[newIndex] };
            }
            return t;
        }));
    };

    const toggleSubtask = (taskId: number, subtaskId: string) => {
        const updatedTasks = tasks.map(t => {
            if (t.id === taskId) {
                return {
                    ...t,
                    subtasks: t.subtasks.map(s =>
                        s.id === subtaskId ? { ...s, completed: !s.completed } : s
                    )
                };
            }
            return t;
        });
        console.log("Updated tasks", updatedTasks);
        setTasks(updatedTasks);

        // Update selected task view as well to reflect changes immediately
        if (selectedTask && selectedTask.id === taskId) {
            const updatedTask = updatedTasks.find(t => t.id === taskId) || null;
            setSelectedTask(updatedTask);
        }
    };

    const columns = [
        { id: 'TODO', title: 'Por Hacer', color: 'bg-slate-500' },
        { id: 'IN_PROGRESS', title: 'En Proceso', color: 'bg-orange-500' },
        { id: 'DONE', title: 'Completado', color: 'bg-emerald-500' },
    ];

    const getPriorityStyles = (p: string) => {
        switch (p) {
            case 'HIGH': return { badge: 'text-rose-400 bg-rose-500/10 border-rose-500/20', bar: 'bg-rose-500' };
            case 'MEDIUM': return { badge: 'text-amber-400 bg-amber-500/10 border-amber-500/20', bar: 'bg-amber-500' };
            case 'LOW': return { badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', bar: 'bg-emerald-500' };
            default: return { badge: 'text-slate-400', bar: 'bg-slate-500' };
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 h-full flex flex-col relative">

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Centro de Misiones</h1>
                    <p className="text-slate-400 text-sm mt-1">Organiza tus operaciones tácticas de E-commerce.</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-500 hover:to-yellow-500 text-white px-6 py-2 rounded-xl font-bold shadow-[0_0_20px_-5px_rgba(251,146,60,0.5)] transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                    <Plus size={18} /> Nueva Misión
                </button>
            </div>

            {/* Kanban Board */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 overflow-auto min-h-[600px] mb-8">
                {columns.map((col) => (
                    <div key={col.id} className="bg-slate-900/30 rounded-2xl p-4 border border-white/5 flex flex-col gap-4 backdrop-blur-sm">
                        {/* Column Header */}
                        <div className="flex items-center gap-3 p-2">
                            <span className={`w-2 h-2 rounded-full ${col.color} shadow-[0_0_10px_currentColor]`} />
                            <h3 className="text-slate-300 font-bold uppercase tracking-widest text-xs">{col.title}</h3>
                            <span className="ml-auto text-slate-600 text-[10px] font-bold bg-white/5 px-2 py-0.5 rounded-full">
                                {tasks.filter(t => t.status === col.id).length}
                            </span>
                        </div>

                        {/* Task Cards */}
                        <div className="flex-1 space-y-3">
                            {tasks.filter(t => t.status === col.id).map((task) => {
                                const styles = getPriorityStyles(task.priority);
                                const completeCount = task.subtasks.filter(s => s.completed).length;
                                const totalCount = task.subtasks.length;
                                const progress = totalCount === 0 ? 0 : (completeCount / totalCount) * 100;

                                return (
                                    <div
                                        key={task.id}
                                        onClick={() => setSelectedTask(task)}
                                        className="group bg-[#151925]/80 backdrop-blur-md border border-white/5 rounded-xl p-4 hover:border-orange-500/30 hover:bg-[#1a2030] transition-all relative overflow-hidden cursor-pointer"
                                    >
                                        {/* Hover Glow */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                                        <div className="relative z-10 flex flex-col gap-3">
                                            <div className="flex justify-between items-start gap-2">
                                                <h4 className="text-slate-200 font-bold text-sm leading-snug">{task.title}</h4>
                                                <button
                                                    onClick={(e) => deleteTask(e, task.id)}
                                                    className="text-slate-600 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100 p-1"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-between mt-1">
                                                <span className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg border", styles.badge)}>
                                                    {task.priority}
                                                </span>

                                                {/* Move Controls */}
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {col.id !== 'TODO' && (
                                                        <button onClick={(e) => moveTask(e, task.id, 'prev')} className="p-1 hover:bg-white/10 rounded flex text-slate-400 hover:text-white">
                                                            <ChevronLeft size={16} />
                                                        </button>
                                                    )}
                                                    {col.id !== 'DONE' && (
                                                        <button onClick={(e) => moveTask(e, task.id, 'next')} className="p-1 hover:bg-white/10 rounded flex text-slate-400 hover:text-white">
                                                            <ChevronRight size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* MINI PROGRESS BAR */}
                                            {totalCount > 0 && (
                                                <div className="mt-2 flex items-center gap-2">
                                                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-orange-500 rounded-full transition-all duration-500"
                                                            style={{ width: `${progress}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-[10px] font-mono text-slate-400">{completeCount}/{totalCount}</span>
                                                </div>
                                            )}

                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* CREATE TASK MODAL */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-[#151925] border border-white/10 rounded-[24px] p-6 w-full max-w-md shadow-2xl space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                        <div className="flex justify-between items-center relative z-10">
                            <h2 className="text-xl font-bold text-white tracking-tight">Nueva Misión</h2>
                            <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-4 relative z-10">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">Nombre de la Misión</label>
                                <input
                                    type="text"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    placeholder="Ej: Escalar campaña..."
                                    className="w-full bg-[#0B1121]/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-orange-500/50 outline-none transition-all placeholder:text-slate-600"
                                    autoFocus
                                />
                            </div>

                            {/* Subtasks Input */}
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">Checklist (Un item por línea)</label>
                                <textarea
                                    value={newTaskSubtasksRaw}
                                    onChange={(e) => setNewTaskSubtasksRaw(e.target.value)}
                                    placeholder="- Crear creativo 1&#10;- Configurar Pixel&#10;- Revisar Copy"
                                    className="w-full bg-[#0B1121]/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-orange-500/50 outline-none transition-all placeholder:text-slate-600 min-h-[100px] resize-none"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest pl-1">Prioridad</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {(['HIGH', 'MEDIUM', 'LOW'] as const).map((p) => (
                                        <button
                                            key={p}
                                            onClick={() => setNewTaskPriority(p)}
                                            className={cn(
                                                "py-2 rounded-lg text-xs font-bold border transition-all",
                                                newTaskPriority === p
                                                    ? (p === 'HIGH' ? "bg-rose-500/20 border-rose-500 text-rose-400" : p === 'MEDIUM' ? "bg-amber-500/20 border-amber-500 text-amber-400" : "bg-emerald-500/20 border-emerald-500 text-emerald-400")
                                                    : "bg-[#0B1121]/50 border-white/5 text-slate-500 hover:bg-white/5"
                                            )}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="pt-2 relative z-10">
                            <button
                                onClick={addTask}
                                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-orange-900/20 transition-all active:scale-[0.98]"
                            >
                                Guardar Misión
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TASK DETAIL MODAL */}
            {selectedTask && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-[#151925] border border-white/10 rounded-[24px] p-6 w-full max-w-lg shadow-2xl relative overflow-hidden flex flex-col max-h-[80vh]">

                        {/* Header */}
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <span className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg border mb-3 inline-block", getPriorityStyles(selectedTask.priority).badge)}>
                                    {selectedTask.priority}
                                </span>
                                <h2 className="text-2xl font-bold text-white leading-tight">{selectedTask.title}</h2>
                            </div>
                            <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-white transition-colors bg-white/5 p-2 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Progress Bar Large */}
                        <div className="mb-6 bg-slate-900/50 p-4 rounded-xl border border-white/5">
                            <div className="flex justify-between text-xs text-slate-400 mb-2 uppercase font-bold tracking-widest">
                                <span>Progreso de la Misión</span>
                                <span>
                                    {selectedTask.subtasks.filter(s => s.completed).length} / {selectedTask.subtasks.length}
                                </span>
                            </div>
                            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full transition-all duration-500"
                                    style={{ width: `${selectedTask.subtasks.length > 0 ? (selectedTask.subtasks.filter(s => s.completed).length / selectedTask.subtasks.length * 100) : 0}%` }}
                                />
                            </div>
                        </div>

                        {/* Subtasks List */}
                        <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
                            {selectedTask.subtasks.length === 0 && (
                                <p className="text-slate-500 italic text-center py-4">No hay sub-tareas definidas.</p>
                            )}
                            {selectedTask.subtasks.map((sub) => (
                                <div
                                    key={sub.id}
                                    onClick={() => toggleSubtask(selectedTask.id, sub.id)}
                                    className={cn(
                                        "flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer group",
                                        sub.completed
                                            ? "bg-slate-900/30 border-emerald-500/20"
                                            : "bg-white/5 border-white/5 hover:bg-white/10"
                                    )}
                                >
                                    <div className={cn(
                                        "w-5 h-5 rounded flex items-center justify-center border transition-colors",
                                        sub.completed ? "bg-emerald-500 border-emerald-500" : "border-slate-500 group-hover:border-slate-300"
                                    )}>
                                        {sub.completed && <CheckSquare size={14} className="text-white" />}
                                    </div>
                                    <span className={cn(
                                        "text-sm transition-all",
                                        sub.completed ? "text-slate-500 line-through" : "text-slate-200"
                                    )}>
                                        {sub.text}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Actions Footer */}
                        <div className="mt-6 pt-4 border-t border-white/5 flex justify-end">
                            <button
                                onClick={() => setSelectedTask(null)}
                                className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-xl font-bold transition-all"
                            >
                                Cerrar
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}
