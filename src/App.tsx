import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, ListTodo, StickyNote, Flame, Palette, Calculator, 
  Menu, X, Sparkles, AlertCircle, Bell, AppWindow
} from 'lucide-react';

import { Task, Note } from './types';
import Dashboard from './components/Dashboard';
import Tasks from './components/Tasks';
import Notes from './components/Notes';
import FocusTimer from './components/FocusTimer';
import SketchCanvas from './components/SketchCanvas';
import CalculatorTool from './components/Calculator';

const DEFAULT_TASKS: Task[] = [
  {
    id: 't-1',
    title: 'Випити склянку теплої води з лимоном 🍋',
    description: 'Корисна звичка для легкого запуску травної та імунної систем зранку.',
    status: 'done',
    priority: 'low',
    createdAt: new Date().toISOString()
  },
  {
    id: 't-2',
    title: 'Підготувати план розвитку на тиждень 📈',
    description: 'Виділити 3 основні великі цілі та розбити їх на локальні підкроки.',
    status: 'in_progress',
    priority: 'high',
    createdAt: new Date().toISOString()
  },
  {
    id: 't-3',
    title: 'Вечірня прогулянка та рефлексія 🍃',
    description: 'Прогулятися парком протягом 30 хвилин без телефону, дати мозку відпочити.',
    status: 'todo',
    priority: 'medium',
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_NOTES: Note[] = [
  {
    id: 'n-1',
    title: 'Моє життєве кредо 💎',
    content: 'Намагатися кожного дня ставати кращою версією себе на 1%. Маленькі кроки створюють великі зміни. Цінувати кожну мить поруч із близькими.',
    tag: 'Особисте 🔒',
    updatedAt: new Date().toISOString(),
    isFavorite: true
  },
  {
    id: 'n-2',
    title: 'Ідея для майбутнього стартапу 🚀',
    content: 'Можливий проект: Створити повністю офлайн-перший цифровий кабінет продуктивності, який береже приватність користувача і допомагає у зручному фокусуванні за методом Помодоро з вбудованим білим шумом.',
    tag: 'Ідея 💡',
    updatedAt: new Date().toISOString(),
    isFavorite: false
  }
];

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  
  // Shared States initialized with Durable client-side storage
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('hub_tasks');
    return saved ? JSON.parse(saved) : DEFAULT_TASKS;
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('hub_notes');
    return saved ? JSON.parse(saved) : DEFAULT_NOTES;
  });

  const [focusSessionsCount, setFocusSessionsCount] = useState<number>(() => {
    const saved = localStorage.getItem('hub_focus_count');
    return saved ? parseInt(saved) : 4; // Start with 4 default sessions
  });

  const [toasts, setToasts] = useState<Toast[]>([]);

  // Synchronizers of states to localStorage
  useEffect(() => {
    localStorage.setItem('hub_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('hub_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('hub_focus_count', focusSessionsCount.toString());
  }, [focusSessionsCount]);

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // State actions
  const handleAddTask = (title: string, priority: Task['priority'], description: string = '') => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title,
      description,
      status: 'todo',
      priority,
      createdAt: new Date().toISOString()
    };
    setTasks((prev) => [newTask, ...prev]);
    showToast(`Завдання "${title}" заплановано!`);
  };

  const handleUpdateTaskStatus = (id: string, status: Task['status']) => {
    let taskTitle = '';
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          taskTitle = t.title;
          return { ...t, status };
        }
        return t;
      })
    );
    if (status === 'done') {
      showToast(`Вітаємо! Завдання "${taskTitle}" успішно виконано! 🎉`);
    } else {
      showToast(`Завдання "${taskTitle}" пересунуто.`);
    }
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showToast('Завдання повністю видалено.');
  };

  const handleAddNote = (title: string, content: string, tag: string) => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title,
      content,
      tag,
      updatedAt: new Date().toISOString(),
      isFavorite: false
    };
    setNotes((prev) => [newNote, ...prev]);
    showToast(`Думка "${title}" успішно зафіксована у сховищі!`);
  };

  const handleUpdateNote = (id: string, updates: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n))
    );
    if (updates.isFavorite !== undefined) {
      showToast(updates.isFavorite ? 'Додано до обраного' : 'Вилучено з обраного', 'info');
    } else {
      showToast('Зміни в нотатці успішно збережено!');
    }
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    showToast('Запис назавжди стерто із вашої пам’яті.');
  };

  const handleFocusSessionComplete = (type: 'work' | 'break' | 'long_break') => {
    if (type === 'work') {
      setFocusSessionsCount((prev) => prev + 1);
      showToast('Чудово! Ви провели 25 хвилин у глибокому фокусі. Отримайте свою заслужену перерву! ☕', 'success');
    } else {
      showToast('Час перерви завершено. Повертаймося до роботи!', 'info');
    }
  };

  const navigationItems = [
    { id: 'home', label: 'Кабінет', icon: <Home className="w-5 h-5" /> },
    { id: 'tasks', label: 'Справи', icon: <ListTodo className="w-5 h-5" /> },
    { id: 'notes', label: 'Думки', icon: <StickyNote className="w-5 h-5" /> },
    { id: 'focus', label: 'Фокус', icon: <Flame className="w-5 h-5" /> },
    { id: 'sketch', label: 'Полотно', icon: <Palette className="w-5 h-5" /> },
    { id: 'calculator', label: 'Інструменти', icon: <Calculator className="w-5 h-5" /> },
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case 'home':
        return (
          <Dashboard 
            tasks={tasks} 
            notes={notes} 
            focusSessionsCount={focusSessionsCount}
            onAddTask={(t, p) => handleAddTask(t, p)}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        );
      case 'tasks':
        return (
          <Tasks 
            tasks={tasks} 
            onAddTask={handleAddTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onDeleteTask={handleDeleteTask}
          />
        );
      case 'notes':
        return (
          <Notes 
            notes={notes} 
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        );
      case 'focus':
        return <FocusTimer onSessionComplete={handleFocusSessionComplete} />;
      case 'sketch':
        return <SketchCanvas />;
      case 'calculator':
        return <CalculatorTool />;
      default:
        return <div className="text-center py-20 text-slate-500">Помилка навігації</div>;
    }
  };

  return (
    <div id="app_root" className="min-h-screen bg-slate-50/70 text-slate-800 font-sans flex flex-col md:flex-row antialiased selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Toast Notification Pipeline */}
      <div className="fixed top-5 right-5 z-50 space-y-3 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xl flex items-start gap-3 pointer-events-auto border-l-4 border-l-indigo-500"
            >
              <div className="bg-indigo-50 rounded-lg p-1.5 text-indigo-600 flex-shrink-0">
                <Bell className="w-4 h-4 animate-bounce" />
              </div>
              <p className="text-slate-700 text-xs font-semibold leading-relaxed">
                {toast.message}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white min-h-screen p-5 justify-between flex-shrink-0 relative overflow-hidden border-r border-slate-850">
        <div className="absolute top-0 left-0 w-full h-w-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mt-40"></div>
        
        <div className="space-y-8 z-10">
          {/* Logo container brand lines */}
          <div className="flex items-center gap-3 px-2 pt-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5.5 h-5.5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm tracking-tight text-white leading-tight">ЦИТАДЕЛЬ</h1>
              <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase">Цифровий Хаб</span>
            </div>
          </div>

          {/* Navigation link items */}
          <nav className="space-y-1.5">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30 font-bold scale-[1.02]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Footer copyright */}
        <div className="z-10 bg-white/5 border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-[10px] text-slate-400 leading-normal">
            <strong>Персональний кабінет</strong><br />
            © {new Date().getFullYear()} • Автономна безпека
          </p>
        </div>
      </aside>

      {/* Mobile Sticky Navigation Header Bar */}
      <header className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8.5 h-8.5 rounded-lg bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="font-extrabold text-xs tracking-tight text-white uppercase">Цитадель</h1>
            <span className="text-[8px] font-mono text-emerald-400 block">ЦИФРОВИЙ ХАБ</span>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Slide-in over interface */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -200 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -200 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="md:hidden fixed inset-y-0 left-0 w-64 bg-slate-950 text-white z-40 p-6 flex flex-col justify-between shadow-2xl"
          >
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-bold text-xs uppercase text-white tracking-widest">Меню хабу</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 hover:bg-white/10 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {navigationItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3.5 px-4.5 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-indigo-600 text-white shadow font-extrabold'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="bg-white/5 p-4 rounded-xl text-center text-[10px] text-slate-500 border border-white/5">
              Цитадель Хаб • Офлайн-перший
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Workstation Dashboard Component Wrapper viewport */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden space-y-6">
        
        {/* Navigation Indicator Header bar */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/50">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 font-sans tracking-wide">
            <span>Цитадель</span>
            <span>/</span>
            <span className="text-slate-700 capitalize font-bold">
              {activeTab === 'home' ? 'Головна консоль' : activeTab === 'tasks' ? 'Робочі справи' : activeTab === 'notes' ? 'База думок' : activeTab === 'focus' ? 'Таймер фокусу' : activeTab === 'sketch' ? 'Полотно ідей' : 'Калькулятор'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 py-1 px-3 rounded-full shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Локальне сховище: Синхронізовано
          </div>
        </div>

        {/* Dynamic section injection with slide in */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          {renderActiveView()}
        </motion.div>

      </main>

    </div>
  );
}
