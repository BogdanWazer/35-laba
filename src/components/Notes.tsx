import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, Trash2, Heart, Star, Sparkles, 
  BookOpen, Edit3, Check, Calendar, Tag, AlertCircle 
} from 'lucide-react';
import { Note } from '../types';

interface NotesProps {
  notes: Note[];
  onAddNote: (title: string, content: string, tag: string) => void;
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
}

const noteTags = ['Всі', 'Ідея 💡', 'Творчість 🎨', 'Робота 💼', 'Навчання 🎓', 'Особисте 🔒'];
const inputTags = ['Ідея 💡', 'Творчість 🎨', 'Робота 💼', 'Навчання 🎓', 'Особисте 🔒'];

export default function Notes({ notes, onAddNote, onUpdateNote, onDeleteNote }: NotesProps) {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagFilter, setSelectedTagFilter] = useState('Всі');
  
  // Note formulation states
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('Ідея 💡');

  // Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editTag, setEditTag] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddNote(title.trim(), content.trim(), tag);
    setTitle('');
    setContent('');
    setTag('Ідея 💡');
    setIsCreating(false);
  };

  const handleStartEdit = (note: Note) => {
    setIsEditing(true);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditTag(note.tag);
  };

  const handleSaveEdit = (id: string) => {
    if (!editTitle.trim() || !editContent.trim()) return;
    onUpdateNote(id, {
      title: editTitle.trim(),
      content: editContent.trim(),
      tag: editTag,
      updatedAt: new Date().toISOString()
    });
    setIsEditing(false);
  };

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = selectedTagFilter === 'Всі' || note.tag === selectedTagFilter;
    return matchesSearch && matchesTag;
  });

  const activeNote = notes.find(n => n.id === selectedNoteId) || filteredNotes[0] || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Side list column */}
      <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4 max-h-[800px] overflow-y-auto">
        <div className="flex justify-between items-center pb-2">
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" /> Сховище думок
          </h3>
          <button
            onClick={() => {
              setIsCreating(true);
              setIsEditing(false);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 py-1.5 px-3.5 rounded-xl shadow transition-all cursor-pointer"
          >
            Нотатка
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Шукати нотатки..."
            className="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-1.5 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm bg-slate-50/40"
          />
        </div>

        {/* Tags bar slider */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {noteTags.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTagFilter(t)}
              className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                selectedTagFilter === t 
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold' 
                  : 'text-slate-500 hover:text-slate-800 bg-slate-50 border border-transparent'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* List of notes */}
        <div className="space-y-2.5 divide-y divide-slate-50">
          {filteredNotes.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs">
              Нічого не знайдено за фільтрами.
            </div>
          ) : (
            filteredNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => {
                  setSelectedNoteId(note.id);
                  setIsCreating(false);
                  setIsEditing(false);
                }}
                className={`w-full text-left p-3.5 rounded-xl transition-all cursor-pointer border flex flex-col justify-between gap-2 group ${
                  activeNote?.id === note.id 
                    ? 'bg-indigo-50/50 border-indigo-150 shadow-sm' 
                    : 'border-transparent bg-slate-50/40 hover:bg-slate-50/90'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[10px] font-bold text-indigo-600 bg-white/80 border border-indigo-100 rounded-md px-1.5 py-0.5 shadow-sm">
                      {note.tag}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateNote(note.id, { isFavorite: !note.isFavorite });
                        }}
                        className={`text-slate-300 hover:text-rose-500 transition-colors cursor-pointer`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${note.isFavorite ? 'text-rose-500 fill-rose-500' : 'text-slate-300'}`} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteNote(note.id);
                          if (selectedNoteId === note.id) setSelectedNoteId(null);
                        }}
                        className="text-slate-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity cursor-pointer"
                        title="Видалити"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{note.title}</h4>
                  <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{note.content}</p>
                </div>
                
                <span className="text-[10px] font-mono text-slate-400 self-end">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detail / Editor workspace Column */}
      <div className="lg:col-span-7">
        <AnimatePresence mode="wait">
          
          {/* Creating new note */}
          {isCreating ? (
            <motion.form
              key="creator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleCreateSubmit}
              className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Напишіть нову нотатку
                </h4>
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
                >
                  Скасувати
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Назва нотатки</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Введіть заголовок..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Категорія / Тег</label>
                  <select
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 outline-none cursor-pointer hover:bg-slate-50 text-sm"
                  >
                    {inputTags.map((itm) => (
                      <option key={itm} value={itm}>{itm}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Текст нотатки</label>
                <textarea
                  required
                  rows={8}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Розпишіть ваші думки, ідеї, плани чи робочі пункти тут..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-md cursor-pointer"
                >
                  Зберегти нотатку
                </button>
              </div>
            </motion.form>
          ) : activeNote ? (
            
            /* Detailed Note Representation / Preview */
            <motion.div
              key="detail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6"
            >
              {isEditing ? (
                /* Editing Mode UI */
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h4 className="font-bold text-slate-800 text-sm">Редагування</h4>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="text-xs font-semibold bg-slate-100 text-slate-700 py-1.5 px-3 rounded-lg cursor-pointer hover:bg-slate-200"
                      >
                        Скасувати
                      </button>
                      <button
                        onClick={() => handleSaveEdit(activeNote.id)}
                        className="text-xs font-semibold bg-indigo-600 text-white py-1.5 px-3.5 rounded-lg flex items-center gap-1 cursor-pointer hover:bg-indigo-700"
                      >
                        <Check className="w-3.5 h-3.5" /> Зберегти
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Назва</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Категорія</label>
                    <select
                      value={editTag}
                      onChange={(e) => setEditTag(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-700 outline-none"
                    >
                      {inputTags.map((itm) => (
                        <option key={itm} value={itm}>{itm}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Вміст</label>
                    <textarea
                      rows={10}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 leading-relaxed focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
              ) : (
                /* Static Detailed Representation */
                <div className="space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg px-2.5 py-1">
                        {activeNote.tag}
                      </span>
                      {activeNote.isFavorite && (
                        <span className="bg-rose-50 border border-rose-100 text-rose-600 rounded-full p-1 leading-none" title="В улюблених">
                          <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleStartEdit(activeNote)}
                        className="flex items-center gap-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 py-1.5 px-3 rounded-xl transition-all cursor-pointer border border-transparent hover:border-indigo-100"
                        title="Редагувати нотатку"
                      >
                        Редагувати <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-850 leading-snug">
                      {activeNote.title}
                    </h2>
                    <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                      {activeNote.content}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1.5 font-mono">
                      <Calendar className="w-3.5 h-3.5" /> Стан редагувань: {new Date(activeNote.updatedAt).toLocaleString('uk-UA')}
                    </span>
                    <span>Цифрова думка</span>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            /* Empty state */
            <div className="bg-white border border-slate-100 rounded-2xl p-16 text-center shadow-sm space-y-3">
              <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-indigo-600">
                <BookOpen className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-slate-800">Тут будуть ваші думки</h4>
              <p className="text-slate-400 text-xs max-w-xs mx-auto">
                Створіть свій перший запис або змініть критерії пошуку.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
