import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Check, X, ListTodo, Filter, Trash2 } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
}

type FilterStatus = 'all' | 'active' | 'completed';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('nova-tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterStatus>('all');

  useEffect(() => {
    localStorage.setItem('nova-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };
    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'active': return tasks.filter(t => !t.completed);
      case 'completed': return tasks.filter(t => t.completed);
      default: return tasks;
    }
  }, [tasks, filter]);

  const stats = {
    total: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-indigo-500/30 overflow-x-hidden">
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(79,70,229,0.15),transparent_50%)] pointer-events-none" />
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(79,70,229,0.1),transparent_50%)] pointer-events-none" />

        <main className="relative max-w-2xl mx-auto px-6 py-16 md:py-24">
            {/* Header Section */}
            <header className="mb-12 flex items-center justify-between">
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3"
                >
                    <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
                        <ListTodo className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                        Nova Task
                    </h1>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="px-3 py-1 bg-zinc-900/50 border border-zinc-800 rounded-full text-xs font-medium text-zinc-400"
                >
                    {stats.active} tasks remaining
                </motion.div>
            </header>

            {/* Input Section */}
            <motion.form
                onSubmit={addTask}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative mb-8 group"
            >
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="What needs to be done?"
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 pr-16 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all duration-300 group-hover:border-zinc-700"
                />
                <button
                    type="submit"
                    disabled={!inputValue.trim()}
                    className="absolute right-2 top-2 bottom-2 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition-all duration-200 flex items-center justify-center shadow-lg shadow-indigo-500/20"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </motion.form>

            <div className="flex items-center justify-between mb-6">
                <div className="flex gap-1 p-1 bg-zinc-900/50 border border-zinc-800 rounded-xl">
                    {(['all', 'active', 'completed'] as FilterStatus[]).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all duration-200 ${
                                filter === f 
                                    ? 'bg-zinc-800 text-white shadow-sm' 
                                    : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                {tasks.some(t => t.completed) && (
                    <button 
                        onClick={() => setTasks(tasks.filter(t => !t.completed))}
                        className="text-xs font-medium text-zinc-500 hover:text-red-400 transition-colors flex items-center gap-1.5"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        Clear completed
                    </button>
                )}
            </div>

            <div className="space-y-3">
                <AnimatePresence mode="popLayout" initial={false}>
                    {filteredTasks.length > 0 ? (
                        filteredTasks.map((task) => (
                            <motion.div
                                layout
                                key={task.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`group relative flex items-center gap-4 p-4 bg-zinc-900/40 border border-zinc-800/50 rounded-2xl hover:bg-zinc-900/60 hover:border-zinc-700 transition-all duration-200 ${
                                    task.completed ? 'opacity-60' : ''
                                }`}
                            >
                                <button
                                    onClick={() => toggleTask(task.id)}
                                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                                        task.completed 
                                            ? 'bg-indigo-500 border-indigo-500 text-white' 
                                            : 'border-zinc-700 group-hover:border-indigo-500/50'
                                    }`}
                                >
                                    {task.completed && <Check className="w-3.5 h-3.5" />}
                                </button>
                                <span 
                                    onClick={() => toggleTask(task.id)}
                                    className={`flex-grow text-base cursor-pointer transition-all duration-200 ${
                                        task.completed ? 'line-through text-zinc-500' : 'text-zinc-200'
                                    }`}
                                >
                                    {task.title}
                                </span>
                                <button
                                    onClick={() => deleteTask(task.id)}
                                    className="opacity-0 group-hover:opacity-100 p-2 text-zinc-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all duration-200"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </motion.div>
                        ))
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="py-20 text-center space-y-4"
                        >
                            <div className="inline-flex p-4 bg-zinc-900/50 border border-zinc-800 rounded-full text-zinc-700">
                                <Filter className="w-8 h-8" />
                            </div>
                            <p className="text-zinc-500 font-medium">
                                {filter === 'all' 
                                    ? "Your task list is empty. Start by adding one!" 
                                    : `No ${filter} tasks found.`}
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {tasks.length > 0 && (
                <motion.footer 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-12 pt-8 border-t border-zinc-900/50 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-600"
                >
                    <div className="flex gap-6">
                        <span>Total: {stats.total}</span>
                        <span>Active: {stats.active}</span>
                        <span>Done: {stats.completed}</span>
                    </div>
                    <div className="text-zinc-700">Nova v1.0</div>
                </motion.footer>
            )}
        </main>
    </div>
  );
}
