import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, Trash2, CheckCircle2, Circle, 
  Play, Check, AlertCircle, LayoutGrid, List,
  Calendar, ArrowRightLeft, Sparkles
} from 'lucide-react';
import { Task } from '../types';

interface TasksProps {
  tasks: Task[];
  onAddTask: (title: string, priority: 'low' | 'medium' | 'high', description: string) => void;
  onUpdateTaskStatus: (id: string, status: Task['status']) => void;
  onDeleteTask: (id: string) => void;
}

export default function Tasks({ tasks, onAddTask, onUpdateTaskStatus, onDeleteTask }: TasksProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // New task form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title.trim(), priority, description.trim());
    setTitle('');
    setDescription('');
    setPriority('medium');
    setShowAddForm(false);
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getPriorityBadge = (p: Task['priority']) => {
    switch (p) {
      case 'low':
        return <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">Низький</span>;
      case 'medium':
        return <span className="bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-full">Середній</span>;
      case 'high':
        return <span className="bg-rose-50 text-rose-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">⚡ Високий</span>;
    }
  };

  const getStatusText = (s: Task['status']) => {
    switch (s) {
      case 'todo': return 'Заплановано';
      case 'in_progress': return 'Виконується';
      case 'done': return 'Завершено';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            📋 Органайзер справ
          </h2>
          <p className="text-sm text-slate-500 mt-1">Організуйте ваші повсякденні завдання, задавайте пріоритети та відстежуйте виконання</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4.5 py-2.5 rounded-xl shadow-md shadow-indigo-100 transition-all cursor-pointer"
        >
          {showAddForm ? 'Скасувати' : 'Нове завдання'}
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Add Task Form with Animation */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6 space-y-4 shadow-inner">
              <h3 className="font-bold text-indigo-950 text-md flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" /> Заповніть дані нового завдання
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-indigo-900">Заголовок завдання</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Наприклад: Підготувати презентацію проекту"
                    className="w-full border border-indigo-100 rounded-xl px-4 py-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-indigo-900">Рівень пріоритету</label>
                  <div className="flex border border-indigo-100 rounded-xl overflow-hidden bg-white p-1 h-[45px] items-center">
                    {(['low', 'medium', 'high'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-all ${
                          priority === p 
                            ? p === 'low' ? 'bg-emerald-550 text-white bg-emerald-600'
                              : p === 'medium' ? 'bg-indigo-600 text-white'
                              : 'bg-rose-600 text-white'
                            : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {p === 'low' ? 'Низький' : p === 'medium' ? 'Середній' : 'Високий'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-indigo-900">Опис завдання (необов'язково)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Додайте більше деталей, посилань чи важливих уточнень..."
                  rows={2}
                  className="w-full border border-indigo-100 rounded-xl px-4 py-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm bg-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-indigo-100/40 text-xs font-medium cursor-pointer"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-md cursor-pointer"
                >
                  Створити справу
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
        
        {/* Search input field */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Пошук завдань за назвою та описом..."
            className="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm bg-white"
          />
        </div>

        {/* Dynamic selector menus */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Статус:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-slate-200 bg-white rounded-lg px-2.5 py-1.5 text-slate-700 outline-none cursor-pointer hover:bg-slate-50"
            >
              <option value="all">Усі статуси</option>
              <option value="todo">Заплановано</option>
              <option value="in_progress">У процесі</option>
              <option value="done">Завершено</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Пріоритет:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs border border-slate-200 bg-white rounded-lg px-2.5 py-1.5 text-slate-700 outline-none cursor-pointer hover:bg-slate-50"
            >
              <option value="all">Усі пріоритети</option>
              <option value="low">Низький</option>
              <option value="medium">Середній</option>
              <option value="high">Високий</option>
            </select>
          </div>

          <div className="border-l border-slate-200 pl-3 flex gap-1 h-7 items-center">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow text-indigo-600 border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
              title="Режим сітки"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow text-indigo-600 border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
              title="Режим списку"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Grid or List Tasks Container */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
          <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-slate-700 font-bold">Нічого не знайдено</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Спробуйте змінити пошуковий запит або налаштування фільтрації, щоб знайти потрібні завдання.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group ${
                  task.status === 'done' ? 'border-slate-100 bg-slate-50/50' : 'border-slate-100'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    {getPriorityBadge(task.priority)}
                    <button
                      onClick={() => onDeleteTask(task.id)}
                      className="text-slate-300 hover:text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                      title="Видалити завдання"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <h4 className={`font-bold text-slate-800 leading-snug ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className={`text-xs leading-relaxed line-clamp-3 ${task.status === 'done' ? 'text-slate-300' : 'text-slate-500'}`}>
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex flex-col gap-3">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Створено: {new Date(task.createdAt).toLocaleDateString('uk-UA')}</span>
                  </div>

                  {/* Flow Steps Buttons */}
                  <div className="flex items-center justify-between gap-1 bg-slate-50/80 p-1 rounded-xl border border-slate-100">
                    <button
                      type="button"
                      onClick={() => onUpdateTaskStatus(task.id, 'todo')}
                      className={`flex-1 text-[10px] sm:text-xs font-semibold py-1 rounded-lg transition-all cursor-pointer ${
                        task.status === 'todo' ? 'bg-white shadow text-slate-700 font-bold border border-slate-150' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      План
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTaskStatus(task.id, 'in_progress')}
                      className={`flex-1 text-[10px] sm:text-xs font-semibold py-1 rounded-lg transition-all cursor-pointer ${
                        task.status === 'in_progress' ? 'bg-indigo-600 text-white shadow font-bold' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      Робочі
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTaskStatus(task.id, 'done')}
                      className={`flex-1 text-[10px] sm:text-xs font-semibold py-1 rounded-lg transition-all cursor-pointer ${
                        task.status === 'done' ? 'bg-emerald-600 text-white shadow font-bold' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      Готово
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-2xl border border-slate-150 overflow-hidden divide-y divide-slate-100 shadow-sm">
          <AnimatePresence mode="popLayout">
            {filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className={`p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 group ${
                  task.status === 'done' ? 'bg-slate-50/50' : 'hover:bg-slate-50/40'
                }`}
              >
                <div className="flex items-start gap-3 flex-1">
                  <button
                    onClick={() => onUpdateTaskStatus(task.id, task.status === 'done' ? 'todo' : 'done')}
                    className="mt-1 flex-shrink-0 cursor-pointer text-slate-300 hover:text-indigo-600 transition-colors"
                  >
                    {task.status === 'done' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 hover:text-indigo-500" />
                    )}
                  </button>
                  <div className="space-y-1">
                    <h4 className={`font-bold text-sm text-slate-800 ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className={`text-xs ${task.status === 'done' ? 'text-slate-300' : 'text-slate-500'} line-clamp-1`}>
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 justify-between">
                  <div className="flex items-center gap-2">
                    {getPriorityBadge(task.priority)}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      task.status === 'todo' ? 'bg-slate-100 text-slate-600' :
                      task.status === 'in_progress' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {getStatusText(task.status)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Fast increment/switch status */}
                    <button
                      onClick={() => {
                        const nextStatus: Task['status'] = task.status === 'todo' ? 'in_progress' : task.status === 'in_progress' ? 'done' : 'todo';
                        onUpdateTaskStatus(task.id, nextStatus);
                      }}
                      className="text-slate-400 hover:text-indigo-600 hover:bg-slate-100 p-1.5 rounded-lg transition-all cursor-pointer"
                      title="Пересунути стан"
                    >
                      <ArrowRightLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteTask(task.id)}
                      className="text-slate-300 hover:text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                      title="Видалити завдання"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
