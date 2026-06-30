import { useState, useEffect } from 'react';
import { Plus, Trash2, StickyNote, X, Check } from 'lucide-react';
import AppBar from '../components/AppBar';
import { Note } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState({ title: '', content: '' });

  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('virus_notes');
    if (saved) setNotes(JSON.parse(saved));
  }, []);

  const saveNotes = (updated: Note[]) => {
    setNotes(updated);
    localStorage.setItem('virus_notes', JSON.stringify(updated));
  };

  const startEdit = (note: Note) => {
    setNewNote({ title: note.title, content: note.content });
    setEditingId(note.id);
    setIsAdding(true);
  };

  const handleSaveNote = () => {
    if (!newNote.title || !newNote.content) return;
    
    if (editingId) {
      const updated = notes.map(n => 
        n.id === editingId 
          ? { ...n, title: newNote.title, content: newNote.content, date: Date.now() } 
          : n
      );
      saveNotes(updated);
    } else {
      const note: Note = {
        id: Date.now().toString(),
        title: newNote.title,
        content: newNote.content,
        date: Date.now(),
      };
      saveNotes([note, ...notes]);
    }
    
    setNewNote({ title: '', content: '' });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    saveNotes(notes.filter(n => n.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 relative">
      <AppBar title="My Notes" showBack />
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {notes.length === 0 && !isAdding && (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <StickyNote size={64} className="mb-4 opacity-10" />
            <p className="font-medium">No notes yet</p>
            <p className="text-xs">Tap the button to create one</p>
          </div>
        )}

        <AnimatePresence>
          {notes.map((note) => (
            <motion.div
              layout
              key={note.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={() => startEdit(note)}
              className="group p-5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-900 transition-all relative overflow-hidden cursor-pointer"
            >
              <button 
                onClick={() => handleDelete(note.id)}
                className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={18} />
              </button>
              <div className="text-[10px] font-bold text-indigo-500 mb-2 uppercase tracking-widest">
                {new Date(note.date).toLocaleDateString()}
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">{note.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{note.content}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-slate-950/40 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold dark:text-white">{editingId ? 'Edit Note' : 'New Note'}</h2>
                <button onClick={() => { setIsAdding(false); setEditingId(null); setNewNote({title: '', content: ''}); }} className="text-slate-400"><X size={24}/></button>
              </div>
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Note Title"
                  value={newNote.title}
                  onChange={e => setNewNote({...newNote, title: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white font-bold"
                />
                <textarea 
                  rows={6}
                  placeholder="Note Content"
                  value={newNote.content}
                  onChange={e => setNewNote({...newNote, content: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white resize-none"
                />
                <button 
                  onClick={handleSaveNote}
                  className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors"
                >
                  <Check size={20} />
                  {editingId ? 'Update Note' : 'Save Note'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setIsAdding(true)}
        className="absolute bottom-8 right-6 w-14 h-14 bg-indigo-600 shadow-xl shadow-indigo-600/30 rounded-full flex items-center justify-center text-white active:scale-90 transition-transform z-30"
      >
        <Plus size={32} />
      </button>
    </div>
  );
}
