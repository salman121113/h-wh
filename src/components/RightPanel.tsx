import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar as CalendarIcon, 
  Lightbulb, 
  CheckSquare, 
  Users, 
  Plus, 
  Trash2, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Mail, 
  Edit, 
  Clock,
  Search
} from 'lucide-react';

interface RightPanelProps {
  activeTab: 'calendar' | 'notes' | 'tasks' | 'contacts';
  onClose: () => void;
  onQuickCompose: (email: string) => void;
}

// Interfaces
interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
}

interface KeepNote {
  id: string;
  title: string;
  content: string;
  color: string;
  updatedAt: string;
}

interface ToDoTask {
  id: string;
  text: string;
  completed: boolean;
}

interface SavedContact {
  id: string;
  name: string;
  email: string;
  phone: string;
}

const NOTE_COLORS = [
  { name: 'Yellow', bg: 'bg-yellow-50 hover:bg-yellow-100 border-yellow-200' },
  { name: 'Blue', bg: 'bg-blue-50 hover:bg-blue-100 border-blue-200' },
  { name: 'Green', bg: 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200' },
  { name: 'Red', bg: 'bg-red-50 hover:bg-red-100 border-red-200' },
  { name: 'Purple', bg: 'bg-purple-50 hover:bg-purple-100 border-purple-200' },
];

export default function RightPanel({ activeTab, onClose, onQuickCompose }: RightPanelProps) {
  // Calendar States
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTime, setNewEventTime] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Notes States
  const [notes, setNotes] = useState<KeepNote[]>([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteColor, setNoteColor] = useState('bg-yellow-50 hover:bg-yellow-100 border-yellow-200');
  const [noteSearch, setNoteSearch] = useState('');

  // Tasks States
  const [tasks, setTasks] = useState<ToDoTask[]>([]);
  const [newTaskText, setNewTaskText] = useState('');

  // Contacts States
  const [contacts, setContacts] = useState<SavedContact[]>([]);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSearch, setContactSearch] = useState('');

  // Load state from localStorage on init
  useEffect(() => {
    try {
      const savedEvents = localStorage.getItem('mailflow_events');
      if (savedEvents) setEvents(JSON.parse(savedEvents));
      else {
        // Initial mock events for a rich feel
        const todayStr = new Date().toISOString().split('T')[0];
        setEvents([
          { id: '1', title: 'Nipa Mail Team Sync', date: todayStr, time: '10:00' },
          { id: '2', title: 'Product Review Meeting', date: todayStr, time: '14:30' }
        ]);
      }

      const savedNotes = localStorage.getItem('mailflow_notes');
      if (savedNotes) setNotes(JSON.parse(savedNotes));
      else {
        setNotes([
          { id: '1', title: 'Project Specs', content: 'Ensure all buttons work 100%. User feedback is important!', color: 'bg-yellow-50 hover:bg-yellow-100 border-yellow-200', updatedAt: new Date().toLocaleDateString() }
        ]);
      }

      const savedTasks = localStorage.getItem('mailflow_tasks');
      if (savedTasks) setTasks(JSON.parse(savedTasks));
      else {
        setTasks([
          { id: '1', text: 'Clean inbox messages', completed: false },
          { id: '2', text: 'Implement 100% logic on all features', completed: true }
        ]);
      }

      const savedContacts = localStorage.getItem('mailflow_contacts');
      if (savedContacts) setContacts(JSON.parse(savedContacts));
      else {
        setContacts([
          { id: '1', name: 'Nipa Agent', email: 'nipaagent@gmail.com', phone: '+1 (555) 0192' },
          { id: '2', name: 'Google Support', email: 'support@google.com', phone: '+1 (800) 555-0100' }
        ]);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Save states to localStorage on change
  const saveEvents = (updated: CalendarEvent[]) => {
    setEvents(updated);
    localStorage.setItem('mailflow_events', JSON.stringify(updated));
  };

  const saveNotes = (updated: KeepNote[]) => {
    setNotes(updated);
    localStorage.setItem('mailflow_notes', JSON.stringify(updated));
  };

  const saveTasks = (updated: ToDoTask[]) => {
    setTasks(updated);
    localStorage.setItem('mailflow_tasks', JSON.stringify(updated));
  };

  const saveContacts = (updated: SavedContact[]) => {
    setContacts(updated);
    localStorage.setItem('mailflow_contacts', JSON.stringify(updated));
  };

  // Calendar event helpers
  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    const dateStr = currentDate.toISOString().split('T')[0];
    const newEvent: CalendarEvent = {
      id: Date.now().toString(),
      title: newEventTitle,
      date: dateStr,
      time: newEventTime || '12:00'
    };
    saveEvents([...events, newEvent]);
    setNewEventTitle('');
    setNewEventTime('');
  };

  const handleDeleteEvent = (id: string) => {
    saveEvents(events.filter(ev => ev.id !== id));
  };

  // Calendar view navigation
  const prevMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const nextMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  // Keep Notes helper
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteContent.trim()) return;
    const newNote: KeepNote = {
      id: Date.now().toString(),
      title: noteTitle || 'Untitled Note',
      content: noteContent,
      color: noteColor,
      updatedAt: new Date().toLocaleDateString()
    };
    saveNotes([newNote, ...notes]);
    setNoteTitle('');
    setNoteContent('');
  };

  const handleDeleteNote = (id: string) => {
    saveNotes(notes.filter(n => n.id !== id));
  };

  // Tasks helper
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    const newTask: ToDoTask = {
      id: Date.now().toString(),
      text: newTaskText,
      completed: false
    };
    saveTasks([...tasks, newTask]);
    setNewTaskText('');
  };

  const toggleTaskCompleted = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDeleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  // Contacts helper
  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim()) return;
    const newContact: SavedContact = {
      id: Date.now().toString(),
      name: contactName,
      email: contactEmail,
      phone: contactPhone || 'No Phone'
    };
    saveContacts([...contacts, newContact]);
    setContactName('');
    setContactEmail('');
    setContactPhone('');
  };

  const handleDeleteContact = (id: string) => {
    saveContacts(contacts.filter(c => c.id !== id));
  };

  // Dynamic filter lists
  const selectedDateStr = currentDate.toISOString().split('T')[0];
  const dayEvents = events.filter(ev => ev.date === selectedDateStr).sort((a,b) => a.time.localeCompare(b.time));

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(noteSearch.toLowerCase()) || 
    n.content.toLowerCase().includes(noteSearch.toLowerCase())
  );

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(contactSearch.toLowerCase()) || 
    c.email.toLowerCase().includes(contactSearch.toLowerCase())
  );

  // Helper Calendar grid variables
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const daysArray = Array.from({ length: totalDays }, (_, i) => i + 1);
  const emptyBoxes = Array.from({ length: firstDayIndex }, (_, i) => i);

  return (
    <div className="w-80 border-l border-slate-150 bg-white h-[calc(100vh-4rem)] flex flex-col overflow-hidden animate-in slide-in-from-right duration-200 z-10 select-text shrink-0">
      {/* Title Header */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2">
          {activeTab === 'calendar' && (
            <>
              <CalendarIcon className="w-4 h-4 text-blue-600" />
              <span className="font-semibold text-sm text-slate-800">Calendar Plan</span>
            </>
          )}
          {activeTab === 'notes' && (
            <>
              <Lightbulb className="w-4 h-4 text-yellow-600" />
              <span className="font-semibold text-sm text-slate-800">Keep Notes</span>
            </>
          )}
          {activeTab === 'tasks' && (
            <>
              <CheckSquare className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-sm text-slate-800">Tasks Checklist</span>
            </>
          )}
          {activeTab === 'contacts' && (
            <>
              <Users className="w-4 h-4 text-red-600" />
              <span className="font-semibold text-sm text-slate-800">Contacts</span>
            </>
          )}
        </div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
          title="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main content viewport */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">

        {/* 1. CALENDAR WIDGET */}
        {activeTab === 'calendar' && (
          <div className="flex flex-col gap-4">
            {/* Month switcher */}
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>{currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}</span>
              <div className="flex items-center gap-1">
                <button onClick={prevMonth} className="p-1 hover:bg-slate-100 rounded focus:outline-none">
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button onClick={nextMonth} className="p-1 hover:bg-slate-100 rounded focus:outline-none">
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Days Calendar grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase">
              <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-xs mb-2">
              {emptyBoxes.map((_, i) => <div key={`empty-${i}`} className="h-6" />)}
              {daysArray.map((day) => {
                const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const hasEvent = events.some(ev => ev.date === dayStr);
                const isSelected = currentDate.getDate() === day;
                return (
                  <button
                    key={`day-${day}`}
                    onClick={() => {
                      const d = new Date(currentDate);
                      d.setDate(day);
                      setCurrentDate(d);
                    }}
                    className={`h-6 w-full rounded flex items-center justify-center relative font-medium focus:outline-none hover:bg-slate-100 ${
                      isSelected ? 'bg-blue-600 text-white hover:bg-blue-700' : 'text-slate-700'
                    }`}
                  >
                    <span>{day}</span>
                    {hasEvent && (
                      <span className={`absolute bottom-0.5 w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-600'}`} />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-3">
              <h4 className="text-xs font-bold text-slate-600 mb-2">
                Events for {currentDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </h4>

              {dayEvents.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">No scheduled events for today.</p>
              ) : (
                <div className="flex flex-col gap-2 mb-4">
                  {dayEvents.map((ev) => (
                    <div key={ev.id} className="flex items-start justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-700 truncate">{ev.title}</p>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {ev.time}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleDeleteEvent(ev.id)}
                        className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-colors focus:outline-none shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add event form */}
              <form onSubmit={handleAddEvent} className="flex flex-col gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400">Add Quick Event</span>
                <input 
                  type="text" 
                  placeholder="Event title..."
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <input 
                  type="time" 
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs py-1 px-3 mt-1 flex items-center justify-center gap-1 cursor-pointer transition-colors">
                  <Plus className="w-3.5 h-3.5" /> Save Event
                </button>
              </form>
            </div>
          </div>
        )}


        {/* 2. KEEP NOTES WIDGET */}
        {activeTab === 'notes' && (
          <div className="flex flex-col gap-4">
            {/* Search notes bar */}
            <div className="flex items-center bg-slate-100 px-2.5 py-1.5 rounded-xl border border-transparent focus-within:bg-white focus-within:ring-1 focus-within:ring-yellow-500">
              <Search className="w-3.5 h-3.5 text-slate-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search notes..."
                value={noteSearch}
                onChange={(e) => setNoteSearch(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs text-slate-700"
              />
            </div>

            {/* Add note form */}
            <form onSubmit={handleAddNote} className="flex flex-col gap-2 p-3 bg-white border border-slate-150 rounded-xl shadow-sm">
              <input 
                type="text" 
                placeholder="Title"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="font-bold text-xs text-slate-700 border-none outline-none placeholder-slate-400 w-full"
              />
              <textarea 
                placeholder="Take a note..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                className="text-xs text-slate-600 border-none outline-none resize-none placeholder-slate-400 min-h-[50px] w-full"
              />
              
              {/* Color choices & Save */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-50">
                <div className="flex gap-1">
                  {NOTE_COLORS.map(color => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setNoteColor(color.bg)}
                      className={`w-4.5 h-4.5 rounded-full border border-slate-200 focus:outline-none ${color.bg.split(' ')[0]} ${
                        noteColor === color.bg ? 'ring-2 ring-yellow-500' : ''
                      }`}
                      title={color.name}
                    />
                  ))}
                </div>
                <button type="submit" className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg text-xs py-1 px-3 flex items-center gap-1 transition-colors cursor-pointer">
                  <Plus className="w-3 h-3" /> Save
                </button>
              </div>
            </form>

            {/* Note Grid List */}
            <div className="flex flex-col gap-3.5">
              {filteredNotes.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4 text-center">No notes found.</p>
              ) : (
                filteredNotes.map((note) => (
                  <div key={note.id} className={`p-3.5 rounded-xl border flex flex-col gap-1 transition-shadow ${note.color}`}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-xs text-slate-800">{note.title}</p>
                      <button 
                        onClick={() => handleDeleteNote(note.id)}
                        className="p-1 hover:bg-black/5 text-slate-400 hover:text-red-600 rounded transition-colors focus:outline-none shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed mt-0.5">{note.content}</p>
                    <span className="text-[9px] text-slate-400 font-medium self-end mt-2">{note.updatedAt}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}


        {/* 3. TASKS CHECKLIST */}
        {activeTab === 'tasks' && (
          <div className="flex flex-col gap-4">
            {/* Add task form */}
            <form onSubmit={handleAddTask} className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl">
              <input 
                type="text" 
                placeholder="Add a task..."
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-slate-700 placeholder-slate-400 w-full"
              />
              <button type="submit" className="bg-emerald-600 text-white rounded-lg p-1 hover:bg-emerald-700 transition-colors focus:outline-none">
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Pending Tasks */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 px-1 mb-1">To Do</span>
              {tasks.filter(t => !t.completed).length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2 px-1">All tasks completed! Good job.</p>
              ) : (
                tasks.filter(t => !t.completed).map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-2 rounded-xl border border-slate-100 hover:bg-slate-50 group">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button 
                        onClick={() => toggleTaskCompleted(t.id)}
                        className="w-4 h-4 rounded-md border border-slate-300 flex items-center justify-center hover:border-emerald-500 focus:outline-none text-transparent hover:text-emerald-500"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <span className="text-xs text-slate-700 truncate">{t.text}</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteTask(t.id)}
                      className="p-1 text-slate-300 hover:text-red-500 rounded focus:outline-none shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Completed Tasks */}
            {tasks.some(t => t.completed) && (
              <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-3">
                <span className="text-[10px] uppercase font-bold text-slate-400 px-1 mb-1">Completed</span>
                {tasks.filter(t => t.completed).map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50/50 hover:bg-slate-50 group">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button 
                        onClick={() => toggleTaskCompleted(t.id)}
                        className="w-4 h-4 rounded-md border border-emerald-500 bg-emerald-50 flex items-center justify-center text-emerald-600 focus:outline-none"
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </button>
                      <span className="text-xs text-slate-400 line-through truncate">{t.text}</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteTask(t.id)}
                      className="p-1 text-slate-300 hover:text-red-500 rounded focus:outline-none shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}


        {/* 4. CONTACTS WIDGET */}
        {activeTab === 'contacts' && (
          <div className="flex flex-col gap-4">
            {/* Search contacts */}
            <div className="flex items-center bg-slate-100 px-2.5 py-1.5 rounded-xl border border-transparent focus-within:bg-white focus-within:ring-1 focus-within:ring-red-500">
              <Search className="w-3.5 h-3.5 text-slate-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search contacts..."
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs text-slate-700"
              />
            </div>

            {/* Quick add contact */}
            <form onSubmit={handleAddContact} className="flex flex-col gap-2 p-3 bg-slate-50 border border-slate-100 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-slate-400">Add Contact</span>
              <input 
                type="text" 
                placeholder="Name" 
                value={contactName}
                required
                onChange={(e) => setContactName(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 focus:outline-none"
              />
              <input 
                type="email" 
                placeholder="Email Address" 
                value={contactEmail}
                required
                onChange={(e) => setContactEmail(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 focus:outline-none"
              />
              <input 
                type="text" 
                placeholder="Phone Number (optional)" 
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 focus:outline-none"
              />
              <button type="submit" className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs py-1 px-3 mt-1 flex items-center justify-center gap-1 transition-colors cursor-pointer">
                <Plus className="w-3 h-3" /> Save Contact
              </button>
            </form>

            {/* Contacts list */}
            <div className="flex flex-col gap-2.5">
              {filteredContacts.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4 text-center">No contacts found.</p>
              ) : (
                filteredContacts.map((contact) => (
                  <div key={contact.id} className="p-3 bg-white border border-slate-150 rounded-xl hover:shadow-sm flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-xs text-slate-800 truncate">{contact.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono truncate">{contact.email}</p>
                      {contact.phone && (
                        <p className="text-[9px] text-slate-400 mt-0.5">{contact.phone}</p>
                      )}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => onQuickCompose(contact.email)}
                        className="p-1 hover:bg-slate-100 text-blue-600 hover:text-blue-700 rounded transition-colors focus:outline-none"
                        title="Send Email"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteContact(contact.id)}
                        className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-colors focus:outline-none"
                        title="Delete Contact"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
