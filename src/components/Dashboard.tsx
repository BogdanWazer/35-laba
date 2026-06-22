import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sun, Moon, Clock, Sparkles, CheckCircle2, 
  StickyNote, Flame, CloudSun, CloudRain, CloudSnow, 
  Wind, Droplets, Thermometer, Plus, ListTodo
} from 'lucide-react';
import { Task, Note } from '../types';

interface DashboardProps {
  tasks: Task[];
  notes: Note[];
  focusSessionsCount: number;
  onAddTask: (title: string, priority: 'low' | 'medium' | 'high') => void;
  onNavigate: (tab: string) => void;
}

const ukrainianCities = [
  { name: 'Київ', temp: 22, condition: 'Сонячно', humidity: 45, wind: 3.4, icon: 'sun' },
  { name: 'Львів', temp: 19, condition: 'Мінлива хмарність', humidity: 62, wind: 4.1, icon: 'cloud-sun' },
  { name: 'Одеса', temp: 25, condition: 'Ясно, морський бриз', humidity: 50, wind: 5.0, icon: 'sun' },
  { name: 'Харків', temp: 21, condition: 'Хмарно', humidity: 55, wind: 2.8, icon: 'cloud' },
  { name: 'Дніпро', temp: 23, condition: 'Сонячно', humidity: 48, wind: 3.1, icon: 'sun' },
  { name: 'Івано-Франківськ', temp: 18, condition: 'Невеликий дощ', humidity: 78, wind: 3.5, icon: 'rain' }
];

const motivationalQuotes = [
  { text: "Найкращий спосіб передбачити майбутнє — створити його.", author: "Пітер Друкер" },
  { text: "Роби, що можеш, з тим, що маєш, там, де ти є.", author: "Теодор Рузвельт" },
  { text: "Успіх — це сума маленьких зусиль, що повторюються день за днем.", author: "Роберт Коллієр" },
  { text: "Секрет того, щоб рухатися вперед, полягає в тому, щоб почати.", author: "Марк Твен" },
  { text: "Маленькі кроки щодня ведуть до великих результатів.", author: "Народна мудрість" },
  { text: "Продуктивність — це не зайнятість. Це вміння фокусуватися на важливому.", author: "Олексій Бабич" }
];

export default function Dashboard({ tasks, notes, focusSessionsCount, onAddTask, onNavigate }: DashboardProps) {
  const [time, setTime] = useState(new Date());
  const [selectedCity, setSelectedCity] = useState(ukrainianCities[0]);
  const [quote, setQuote] = useState(motivationalQuotes[0]);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [quickTaskPriority, setQuickTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Select daily quote based on calendar date so it stays consistent for the day
    const day = new Date().getDate();
    setQuote(motivationalQuotes[day % motivationalQuotes.length]);
  }, []);

  const getGreeting = () => {
    const hour = time.getHours();
    if (hour >= 5 && hour < 12) return { text: 'Доброго ранку', icon: <Sun className="w-8 h-8 text-amber-500 animate-spin-slow" /> };
    if (hour >= 12 && hour < 18) return { text: 'Доброго дня', icon: <Sun className="w-8 h-8 text-orange-500" /> };
    if (hour >= 18 && hour < 23) return { text: 'Доброго вечора', icon: <Moon className="w-8 h-8 text-indigo-400" /> };
    return { text: 'Доброї ночі', icon: <Moon className="w-8 h-8 text-blue-300" /> };
  };

  const formattedDate = time.toLocaleDateString('uk-UA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const formattedTime = time.toLocaleTimeString('uk-UA', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const activeTasks = tasks.filter(t => t.status !== 'done');
  const greeting = getGreeting();

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    onAddTask(quickTaskTitle.trim(), quickTaskPriority);
    setQuickTaskTitle('');
  };

  const getWeatherIcon = (iconName: string) => {
    switch (iconName) {
      case 'sun': return <Sun className="w-10 h-10 text-amber-500" />;
      case 'cloud-sun': return <CloudSun className="w-10 h-10 text-sky-400" />;
      case 'rain': return <CloudRain className="w-10 h-10 text-blue-400" />;
      case 'snow': return <CloudSnow className="w-10 h-10 text-blue-200" />;
      default: return <CloudSun className="w-10 h-10 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Header Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-700/50">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl -ml-20 -mb-20"></div>

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {greeting.icon}
              <motion.h1 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl sm:text-3xl font-bold tracking-tight"
              >
                {greeting.text}, Олеже! 👋
              </motion.h1>
            </div>
            <p className="text-slate-300 text-sm sm:text-base max-w-md">
              Ласкаво просимо до вашого персонального центру продуктивності. Сьогодні чудовий день для нових звершень!
            </p>
            <div className="text-xs sm:text-sm text-indigo-200 font-medium bg-indigo-500/20 py-1.5 px-3.5 rounded-full inline-block">
              📅 {formattedDate}
            </div>
          </div>

          <div className="flex flex-col items-end justify-center bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-white/10 min-w-[200px] text-center md:text-right">
            <div className="text-slate-400 text-xs font-mono tracking-wider uppercase flex items-center gap-1.5 justify-center md:justify-end mb-1">
              <Clock className="w-3.5 h-3.5" /> ХІД ЧАСУ (КИЇВ)
            </div>
            <div className="text-3xl sm:text-4xl font-semibold font-mono tracking-wider text-emerald-400">
              {formattedTime}
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Stats Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div 
            onClick={() => onNavigate('tasks')}
            className="group cursor-pointer bg-white rounded-2xl p-6 border border-slate-100 hover:border-indigo-100 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
          >
            <div className="flex justify-between items-center">
              <div className="bg-indigo-50 rounded-xl p-3 text-indigo-600 transition-colors group-hover:bg-indigo-100">
                <ListTodo className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-slate-400 bg-slate-50 py-1 px-2 rounded-md">Завдання</span>
            </div>
            <div className="mt-4">
              <h3 className="text-slate-500 text-xs font-medium uppercase tracking-wider">Активні завдання</h3>
              <p className="text-2xl sm:text-3xl font-bold text-slate-800 mt-1">
                {activeTasks.length} <span className="text-sm font-normal text-slate-400">з {tasks.length}</span>
              </p>
            </div>
          </div>

          <div 
            onClick={() => onNavigate('notes')}
            className="group cursor-pointer bg-white rounded-2xl p-6 border border-slate-100 hover:border-emerald-100 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
          >
            <div className="flex justify-between items-center">
              <div className="bg-emerald-50 rounded-xl p-3 text-emerald-600 transition-colors group-hover:bg-emerald-100">
                <StickyNote className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-slate-400 bg-slate-50 py-1 px-2 rounded-md">Нотатки</span>
            </div>
            <div className="mt-4">
              <h3 className="text-slate-500 text-xs font-medium uppercase tracking-wider">Збережено думок</h3>
              <p className="text-2xl sm:text-3xl font-bold text-slate-800 mt-1">
                {notes.length} <span className="text-sm font-normal text-slate-400">записів</span>
              </p>
            </div>
          </div>

          <div 
            onClick={() => onNavigate('focus')}
            className="group cursor-pointer bg-white rounded-2xl p-6 border border-slate-100 hover:border-orange-100 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
          >
            <div className="flex justify-between items-center">
              <div className="bg-orange-50 rounded-xl p-3 text-orange-600 transition-colors group-hover:bg-orange-100">
                <Flame className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-slate-400 bg-slate-50 py-1 px-2 rounded-md">Фокус</span>
            </div>
            <div className="mt-4">
              <h3 className="text-slate-500 text-xs font-medium uppercase tracking-wider">Сесій концентрації</h3>
              <p className="text-2xl sm:text-3xl font-bold text-slate-800 mt-1">
                {focusSessionsCount} <span className="text-sm font-normal text-slate-400">завершено</span>
              </p>
            </div>
          </div>
        </div>

        {/* Weather Widget */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 flex flex-col justify-between shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-slate-800 font-bold text-lg flex items-center gap-1.5">
                <CloudSun className="w-5 h-5 text-indigo-500" /> Погода в Україні
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">Виберіть місто для перегляду</p>
            </div>
            <select 
              value={selectedCity.name}
              onChange={(e) => {
                const found = ukrainianCities.find(c => c.name === e.target.value);
                if (found) setSelectedCity(found);
              }}
              className="font-sans text-sm border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 bg-slate-50/50 hover:bg-slate-100 transition-colors outline-none cursor-pointer"
            >
              {ukrainianCities.map(city => (
                <option key={city.name} value={city.name}>{city.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between my-5">
            <div className="flex items-center gap-3">
              {getWeatherIcon(selectedCity.icon)}
              <div>
                <div className="text-3xl font-extrabold text-slate-800 font-sans">
                  {selectedCity.temp}°C
                </div>
                <div className="text-sm font-semibold text-slate-600">
                  {selectedCity.condition}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-slate-50 rounded-xl p-3 text-slate-600 text-xs font-medium border border-slate-100">
            <div className="flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-500" />
              <span>Вологість: <strong>{selectedCity.humidity}%</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-teal-500" />
              <span>Вітер: <strong>{selectedCity.wind} м/с</strong></span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Add Task */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-slate-800 font-bold text-lg flex items-center gap-1.5 mb-3">
              <Sparkles className="w-5 h-5 text-amber-500" /> Швидке планування
            </h3>
            <p className="text-slate-500 text-sm mb-4">
              Швидко зафіксуйте ідея-завдання, щоб вона не загубилася. Ви зможете розпланувати деталі у вкладці Органайзера.
            </p>
            <form onSubmit={handleQuickAdd} className="space-y-3.5">
              <div>
                <input 
                  type="text" 
                  value={quickTaskTitle}
                  onChange={(e) => setQuickTaskTitle(e.target.value)}
                  placeholder="Що потрібно зробити?"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-medium">Пріоритет:</span>
                  <div className="flex border border-slate-200 rounded-lg overflow-hidden bg-slate-5/50 p-0.5">
                    {(['low', 'medium', 'high'] as const).map((priority) => (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setQuickTaskPriority(priority)}
                        className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                          quickTaskPriority === priority 
                            ? priority === 'low' ? 'bg-emerald-50 text-emerald-700' 
                              : priority === 'medium' ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-rose-50 text-rose-700'
                            : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {priority === 'low' ? 'Низький' : priority === 'medium' ? 'Середній' : 'Високий'}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!quickTaskTitle.trim()}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-all ${
                    quickTaskTitle.trim() 
                      ? 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-indigo-100 hover:shadow-indigo-200' 
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  <Plus className="w-4 h-4" /> Додати
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Inspirational Wisdom Block */}
        <div className="bg-gradient-to-br from-indigo-50/50 via-slate-50 to-emerald-50/50 rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase bg-indigo-100/60 py-1 px-3 rounded-full">
              МУДРІСТЬ дня
            </span>
            <div className="space-y-2">
              <p className="text-slate-700 font-serif italic text-base sm:text-lg leading-relaxed">
                "{quote.text}"
              </p>
              <p className="text-slate-500 text-xs sm:text-sm font-semibold text-right">
                — {quote.author}
              </p>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-200/60 flex items-center justify-between text-slate-500 text-xs">
            <span>Цю мудрість підібрано автоматично відповідно до календаря.</span>
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
          </div>
        </div>

      </div>
    </div>
  );
}
