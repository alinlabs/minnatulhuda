
import React, { useState, useEffect } from 'react';
import { translations, Language } from '../utils/translations';

// --- CONFIG ---
const WORKER_URL = 'https://api-sekolah-minnatulhuda.halo-minnatulhuda.workers.dev';

interface DashboardWidgetsProps {
  user: any;
  language: Language;
  studentProfile?: any;
}

// --- TYPES ---
interface Note {
  noteId: string;
  timestamp: string;
  title: string;
  content: string;
  pinned: boolean;
}

interface Todo {
  todoId: string;
  timestamp: string;
  title: string;
  completed: boolean;
  pinned: boolean;
}

interface ScheduleItem {
  scheduleId: string;
  title: string;
  description: string;
  time: string;
}

interface CalendarDay {
  date: string; // YYYY-MM-DD
  schedule: ScheduleItem[];
}

// --- ICONS ---
const Icons = {
  calendar: () => <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>,
  check: () => <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>,
  trash: () => <svg className="w-4 h-4 text-red-400 hover:text-red-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>,
  edit: () => <svg className="w-4 h-4 text-slate-400 hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>,
  pin: ({ active }: { active: boolean }) => <svg className={`w-4 h-4 transition-colors ${active ? 'text-amber-500 fill-amber-500' : 'text-slate-300 hover:text-amber-500'}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none"><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>,
  plus: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>,
  refresh: () => <svg className="w-4 h-4 text-slate-400 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>,
  clock: () => <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>,
  chevronLeft: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>,
  chevronRight: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>,
  chevronDown: ({ open }: { open: boolean }) => <svg className={`w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>,
  close: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>,
  school: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>,
  userCard: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path></svg>,
  copy: () => <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>,
  mapPin: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>,
  phone: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>,
  mail: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>,
  cake: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 6v2m3-2v2m3-2v2M9 3h.01M12 3h.01M15 3h.01M21 21v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7h18zm-3-9v-2a2 2 0 00-2-2H8a2 2 0 00-2 2v2h12z"></path></svg>,
  users: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>,
  idCard: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path></svg>,
  gender: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>,
  academic: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"></path></svg>,
  key: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>,
  eye: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>,
  eyeOff: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path></svg>
};

const DashboardWidgets: React.FC<DashboardWidgetsProps> = ({ user, language, studentProfile }) => {
  const idAccount = user?.id || 'GUEST';

  // --- STATE ---
  const [notes, setNotes] = useState<Note[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [calendarData, setCalendarData] = useState<CalendarDay[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Student Profile & Account Collapse State
  const [isStudentExpanded, setIsStudentExpanded] = useState(false);
  const [isAccountExpanded, setIsAccountExpanded] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Mobile Tabs State (Default Calendar)
  const [activeMobileTab, setActiveMobileTab] = useState<'all' | 'calendar' | 'notes' | 'todos'>('calendar');

  // Edit States
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [tempTodoTitle, setTempTodoTitle] = useState('');

  // Calendar State
  const [viewDate, setViewDate] = useState(new Date()); 
  const [selectedDateModal, setSelectedDateModal] = useState<string | null>(null); 

  // Inputs for creation
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [todoTitle, setTodoTitle] = useState('');
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleDesc, setScheduleDesc] = useState('');
  const [scheduleTime, setScheduleTime] = useState('08:00');

  // --- HELPERS ---
  const getDisplayRole = (role: string) => {
      const lowerRole = role.toLowerCase();
      if (lowerRole === 'student' || lowerRole === 'parrent' || lowerRole === 'ws') return 'Wali Santri';
      if (lowerRole === 'teacher' || lowerRole === 'gr') return 'Pengajar';
      if (lowerRole === 'staff' || lowerRole === 'st') return 'Staff TU';
      if (lowerRole === 'admin' || lowerRole === 'administrator' || lowerRole === 'ad') return 'Administrator';
      return 'Pengunjung';
  };

  const handleCopyId = () => {
      navigator.clipboard.writeText(user.id);
      alert('ID Akun disalin!');
  };

  const handleCopyNISN = (e: React.MouseEvent) => {
      e.stopPropagation();
      if(studentProfile?.nisn) {
          navigator.clipboard.writeText(studentProfile.nisn);
          alert('NISN disalin!');
      }
  };

  const formatDate = (isoString: string) => {
      if (!isoString) return '-';
      try {
          return new Date(isoString).toLocaleDateString('id-ID', {
              day: 'numeric', month: 'short', year: 'numeric'
          });
      } catch (e) { return isoString; }
  };

  // --- API HELPERS ---
  const fetchData = async () => {
    if (!idAccount || idAccount === 'GUEST') return;
    setIsLoading(true);
    try {
        const [notesRes, todoRes, calRes] = await Promise.all([
            fetch(`${WORKER_URL}/api/data?type=notes&id=${idAccount}`),
            fetch(`${WORKER_URL}/api/data?type=todolist&id=${idAccount}`),
            fetch(`${WORKER_URL}/api/data?type=calendar&id=${idAccount}`)
        ]);

        const notesJson = await notesRes.json();
        const todoJson = await todoRes.json();
        const calJson = await calRes.json();

        if (notesJson.notes) setNotes(notesJson.notes);
        if (todoJson.todolist) setTodos(todoJson.todolist);
        if (calJson.calendar) setCalendarData(calJson.calendar);

    } catch (error) {
        console.error("Failed to fetch dashboard data", error);
    } finally {
        setIsLoading(false);
    }
  };

  const saveData = async (type: 'notes' | 'todolist' | 'calendar', data: any[]) => {
      try {
          await fetch(`${WORKER_URL}/api/data?type=${type}&id=${idAccount}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ [type]: data, idAccount })
          });
      } catch (e) {
          console.error(`Failed to save ${type}`, e);
          alert("Gagal menyimpan data ke server.");
      }
  };

  useEffect(() => {
      fetchData();
  }, [idAccount]);

  // --- CALENDAR LOGIC ---
  const getDaysInMonth = (date: Date) => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sun, 1 = Mon...
      
      const days = [];
      // Add empty slots for days before the 1st
      for (let i = 0; i < firstDayOfWeek; i++) {
          days.push(null);
      }
      // Add actual days
      for (let i = 1; i <= daysInMonth; i++) {
          days.push(new Date(year, month, i));
      }
      return days;
  };

  const changeMonth = (offset: number) => {
      const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1);
      setViewDate(newDate);
  };

  const addSchedule = async () => {
      if (!selectedDateModal || !scheduleTitle.trim()) return;
      
      const newEvent: ScheduleItem = {
          scheduleId: `SCH-${Date.now()}`,
          title: scheduleTitle,
          description: scheduleDesc,
          time: scheduleTime
      };

      let updatedCalendar = [...calendarData];
      const existingDateIndex = updatedCalendar.findIndex(d => d.date === selectedDateModal);

      if (existingDateIndex >= 0) {
          // Append to existing date
          updatedCalendar[existingDateIndex].schedule.push(newEvent);
      } else {
          // Create new date entry
          updatedCalendar.push({ date: selectedDateModal, schedule: [newEvent] });
      }

      setCalendarData(updatedCalendar);
      setScheduleTitle('');
      setScheduleDesc('');
      await saveData('calendar', updatedCalendar);
  };

  const deleteSchedule = async (date: string, id: string) => {
      let updatedCalendar = calendarData.map(d => {
          if (d.date === date) {
              return { ...d, schedule: d.schedule.filter(s => s.scheduleId !== id) };
          }
          return d;
      }).filter(d => d.schedule.length > 0); // Remove date entry if no events left
      
      setCalendarData(updatedCalendar);
      await saveData('calendar', updatedCalendar);
  };

  // --- NOTES LOGIC ---
  const saveNote = async () => {
      if (!noteTitle.trim() && !noteContent.trim()) return;
      
      let updatedNotes = [...notes];
      
      if (editingNote) {
          updatedNotes = updatedNotes.map(n => n.noteId === editingNote.noteId ? { ...n, title: noteTitle, content: noteContent, timestamp: new Date().toISOString() } : n);
          setEditingNote(null);
      } else {
          const newNote: Note = {
              noteId: `NOTE-${Date.now()}`,
              timestamp: new Date().toISOString(),
              title: noteTitle.trim() || 'Tanpa Judul',
              content: noteContent,
              pinned: false
          };
          updatedNotes = [newNote, ...updatedNotes];
      }

      setNotes(updatedNotes);
      setNoteTitle('');
      setNoteContent('');
      await saveData('notes', updatedNotes);
  };

  const startEditNote = (note: Note) => {
      setEditingNote(note);
      setNoteTitle(note.title);
      setNoteContent(note.content);
  };

  const deleteNote = async (id: string) => {
      const updated = notes.filter(n => n.noteId !== id);
      setNotes(updated);
      await saveData('notes', updated);
  };

  const togglePinNote = async (id: string) => {
      const updated = notes.map(n => n.noteId === id ? { ...n, pinned: !n.pinned } : n);
      setNotes(updated);
      await saveData('notes', updated);
  };

  // --- TODO LOGIC ---
  const addTodo = async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!todoTitle.trim()) return;
      
      const newTodo: Todo = {
          todoId: `TODO-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: todoTitle,
          completed: false,
          pinned: false
      };
      
      const updated = [newTodo, ...todos];
      setTodos(updated);
      setTodoTitle('');
      await saveData('todolist', updated);
  };

  const startEditTodo = (todo: Todo) => {
      setEditingTodoId(todo.todoId);
      setTempTodoTitle(todo.title);
  };

  const saveEditTodo = async (id: string) => {
      if (!tempTodoTitle.trim()) return;
      const updated = todos.map(t => t.todoId === id ? { ...t, title: tempTodoTitle } : t);
      setTodos(updated);
      setEditingTodoId(null);
      await saveData('todolist', updated);
  };

  const toggleTodo = async (id: string) => {
      const updated = todos.map(t => t.todoId === id ? { ...t, completed: !t.completed } : t);
      setTodos(updated);
      await saveData('todolist', updated);
  };

  const deleteTodo = async (id: string) => {
      const updated = todos.filter(t => t.todoId !== id);
      setTodos(updated);
      await saveData('todolist', updated);
  };

  const togglePinTodo = async (id: string) => {
      const updated = todos.map(t => t.todoId === id ? { ...t, pinned: !t.pinned } : t);
      setTodos(updated);
      await saveData('todolist', updated);
  };

  const sortedNotes = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const sortedTodos = [...todos].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  
  // Get events for specific date
  const getEventsForDate = (dateStr: string) => {
      return calendarData.find(d => d.date === dateStr)?.schedule || [];
  };

  const activeDateEvents = selectedDateModal ? getEventsForDate(selectedDateModal) : [];

  return (
    <div className="flex flex-col gap-6 mb-8">
      
      {/* 1. PROFILE & STUDENT INFO (FULL WIDTH - CUSTOM HTML STRUCTURE) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800 relative group">
          <div className="h-28 bg-gradient-to-r from-emerald-600 to-teal-700 relative overflow-hidden">
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          </div>
          <div className="px-6 pb-6 relative">
              <div className="relative -mt-12 mb-4 flex justify-center">
                  <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-800 p-1.5 shadow-lg relative z-10">
                      <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-3xl overflow-hidden border-2 border-slate-50 dark:border-slate-600">
                          {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-4 border-white dark:border-slate-800 rounded-full"></div>
                  </div>
              </div>
              <div className="text-center mb-6">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-xl font-lora leading-tight mb-1">{user.name}</h3>
                  <span className="inline-block px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider rounded-full border border-emerald-100 dark:border-emerald-800/50">
                      {getDisplayRole(user.role)}
                  </span>
                  <div 
                    className="mt-4 flex items-center justify-center gap-2 bg-slate-50 dark:bg-slate-800/50 py-2 px-3 rounded-lg border border-slate-100 dark:border-slate-700 mx-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group/id"
                    onClick={handleCopyId}
                  >
                      <span className="text-xs text-slate-400 font-mono">ID:</span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 font-mono tracking-wide">{user.id}</span>
                      <span className="text-slate-400 opacity-0 group-hover/id:opacity-100 transition-opacity"><Icons.copy /></span>
                  </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-dashed border-slate-200 dark:border-slate-700">
                  <button 
                    onClick={() => setIsAccountExpanded(!isAccountExpanded)}
                    className={`w-full bg-gradient-to-br rounded-xl p-4 border relative overflow-hidden group/card hover:shadow-lg transition-all duration-300 ${isAccountExpanded ? 'from-blue-50 to-white dark:from-slate-800 dark:to-slate-800/50 border-blue-200 dark:border-blue-800' : 'from-slate-50 to-white dark:from-slate-800 dark:to-slate-800/50 border-slate-200 dark:border-slate-700'}`}
                  >
                      <div className="relative z-10">
                          <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg shadow-sm text-blue-600 dark:text-blue-400 border border-slate-100 dark:border-slate-600 transition-colors ${isAccountExpanded ? 'bg-blue-100 dark:bg-blue-900/40' : 'bg-white dark:bg-slate-700'}`}>
                                  <Icons.idCard />
                              </div>
                              <div className="text-left flex-grow">
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">{translations[language].common.account_info}</span>
                                  <h5 className="font-bold text-slate-700 dark:text-slate-200 text-sm leading-tight transition-colors">{translations[language].common.my_account_detail}</h5>
                              </div>
                              <div className={`text-slate-400 transition-transform duration-300 ${isAccountExpanded ? 'rotate-180 text-blue-500' : ''}`}>
                                  <Icons.chevronDown open={isAccountExpanded} />
                              </div>
                          </div>
                      </div>
                  </button>
                  <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isAccountExpanded ? 'max-h-[800px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-3">
                          <div className="flex items-start gap-3">
                              <div className="mt-0.5 text-slate-400"><Icons.mail /></div>
                              <div className="flex-grow">
                                  <span className="block text-[10px] text-slate-400 uppercase font-bold">{translations[language].common.email}</span>
                                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 break-all">{user.email}</span>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <div className="mt-0.5 text-slate-400"><Icons.phone /></div>
                              <div>
                                  <span className="block text-[10px] text-slate-400 uppercase font-bold">{translations[language].common.phone}</span>
                                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{user.telpon}</span>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <div className="mt-0.5 text-slate-400"><Icons.key /></div>
                              <div className="flex-grow">
                                  <span className="block text-[10px] text-slate-400 uppercase font-bold">{translations[language].common.password}</span>
                                  <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 font-mono">{showPassword ? user.password : '••••••••'}</span>
                                      <button onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-blue-500 transition-colors">
                                          {showPassword ? <Icons.eyeOff /> : <Icons.eye />}
                                      </button>
                                  </div>
                              </div>
                          </div>
                          {user.uniquecode && (
                              <div className="flex items-start gap-3">
                                  <div className="mt-0.5 text-slate-400"><Icons.userCard /></div>
                                  <div>
                                      <span className="block text-[10px] text-slate-400 uppercase font-bold">{translations[language].common.unique_code}</span>
                                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 font-mono">{user.uniquecode}</span>
                                  </div>
                              </div>
                          )}
                          <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 text-[10px] text-slate-400">
                              <Icons.calendar /> Terdaftar sejak: {formatDate(user.createdAt)}
                          </div>
                      </div>
                  </div>
              </div>
              
              {/* STUDENT PROFILE ACCORDION */}
              {studentProfile && (
                  <div className="mt-6 pt-6 border-t border-dashed border-slate-200 dark:border-slate-700">
                      <button 
                        onClick={() => setIsStudentExpanded(!isStudentExpanded)}
                        className={`w-full bg-gradient-to-br rounded-xl p-4 border relative overflow-hidden group/card hover:shadow-lg transition-all duration-300 ${isStudentExpanded ? 'from-emerald-50 to-white dark:from-slate-800 dark:to-slate-800/50 border-emerald-200 dark:border-emerald-800' : 'from-slate-50 to-white dark:from-slate-800 dark:to-slate-800/50 border-slate-200 dark:border-slate-700'}`}
                      >
                          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100 dark:bg-emerald-900/20 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover/card:scale-110"></div>
                          <div className="relative z-10">
                              <div className="flex items-center gap-3">
                                  <div className={`p-2 rounded-lg shadow-sm text-emerald-600 dark:text-emerald-400 border border-slate-100 dark:border-slate-600 transition-colors ${isStudentExpanded ? 'bg-emerald-100 dark:bg-emerald-900/40' : 'bg-white dark:bg-slate-700'}`}>
                                      <Icons.userCard />
                                  </div>
                                  <div className="text-left flex-grow">
                                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">{translations[language].common.related_student_data}</span>
                                      <h5 className="font-bold text-slate-700 dark:text-slate-200 text-sm leading-tight group-hover/card:text-emerald-700 dark:group-hover/card:text-emerald-400 transition-colors">{studentProfile.identitas?.nama}</h5>
                                  </div>
                                  <div className={`text-slate-400 transition-transform duration-300 ${isStudentExpanded ? 'rotate-180 text-emerald-500' : ''}`}>
                                      <Icons.chevronDown open={isStudentExpanded} />
                                  </div>
                              </div>
                          </div>
                      </button>
                      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isStudentExpanded ? 'max-h-[800px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                          <div className="space-y-4 px-1">
                              <div className="text-center bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                                  <div 
                                    className="inline-flex items-center gap-2 px-4 py-1.5 bg-white dark:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 text-sm font-mono cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors group/nisn border border-slate-100 dark:border-slate-700 shadow-sm" 
                                    title="Salin NISN"
                                    onClick={handleCopyNISN}
                                  >
                                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{studentProfile.nisn}</span>
                                      <span className="opacity-0 group-hover/nisn:opacity-100 transition-opacity"><Icons.copy /></span>
                                  </div>
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
                                      <span className="text-[9px] text-slate-400 uppercase font-bold block mb-1">{translations[language].common.class}</span>
                                      <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{studentProfile.status?.kelas}</span>
                                  </div>
                                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
                                      <span className="text-[9px] text-slate-400 uppercase font-bold block mb-1">{translations[language].common.school}</span>
                                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase">{studentProfile.status?.sekolah}</span>
                                  </div>
                              </div>
                              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-3">
                                  <div className="flex items-start gap-3">
                                      <div className="mt-0.5 text-slate-400"><Icons.cake /></div>
                                      <div>
                                          <span className="block text-[10px] text-slate-400 uppercase font-bold">{translations[language].common.dob}</span>
                                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{studentProfile.identitas?.tempat_lahir}, {studentProfile.identitas?.tanggal_lahir}</span>
                                      </div>
                                  </div>
                                  <div className="flex items-start gap-3">
                                      <div className="mt-0.5 text-slate-400"><Icons.gender /></div>
                                      <div>
                                          <span className="block text-[10px] text-slate-400 uppercase font-bold">{translations[language].common.gender}</span>
                                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{studentProfile.identitas?.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                                      </div>
                                  </div>
                              </div>
                              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-2">
                                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300"><Icons.phone /> {studentProfile.identitas?.telpon || '-'}</div>
                                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300"><Icons.mail /> {studentProfile.identitas?.email || '-'}</div>
                                  <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700">
                                      <div className="flex gap-2">
                                          <div className="mt-0.5 text-slate-400 flex-shrink-0"><Icons.mapPin /></div>
                                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{studentProfile.alamat?.detail}, {studentProfile.alamat?.desa}, {studentProfile.alamat?.kec}, {studentProfile.alamat?.kota}</p>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              )}
          </div>
      </div>

      {/* MOBILE TABS (Visible only on Mobile) */}
      <div className="md:hidden flex justify-center mb-2">
          <div className="bg-white dark:bg-slate-900 p-1.5 rounded-full shadow-sm border border-slate-100 dark:border-slate-800 inline-flex flex-wrap justify-center gap-1">
              {[
                  { id: 'all', label: translations[language].dashboard.tab_all || 'Semua' },
                  { id: 'calendar', label: translations[language].common.calendar || 'Kalender' },
                  { id: 'notes', label: translations[language].common.notes || 'Catatan' },
                  { id: 'todos', label: translations[language].common.todos || 'To Do List' }
              ].map((tab) => (
                  <button
                      key={tab.id}
                      onClick={() => setActiveMobileTab(tab.id as any)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 whitespace-nowrap ${
                          activeMobileTab === tab.id 
                          ? 'bg-emerald-600 text-white shadow-md' 
                          : 'text-slate-500 hover:text-emerald-600'
                      }`}
                  >
                      {tab.label}
                  </button>
              ))}
          </div>
      </div>

      {/* 2. WIDGETS GRID (3 COLUMNS BELOW PROFILE) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* NOTES WIDGET */}
          <div className={`bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex-col h-[500px] ${activeMobileTab === 'all' || activeMobileTab === 'notes' ? 'flex' : 'hidden md:flex'}`}>
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span> {translations[language].common.notes || 'Catatan'} ({notes.length})
                  </h4>
                  {editingNote && <span className="text-xs text-amber-500 font-bold animate-pulse">{translations[language].common.edit_mode || 'Mode Edit'}</span>}
              </div>
              
              {/* Input */}
              <div className="space-y-2 mb-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                  <input 
                      className="w-full bg-transparent text-sm font-bold placeholder-slate-400 text-slate-700 dark:text-slate-200 outline-none"
                      placeholder={translations[language].common.note_title || "Judul Catatan..."}
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                  />
                  <div className="h-px bg-slate-200 dark:bg-slate-700 w-full"></div>
                  <textarea 
                      className="w-full bg-transparent text-xs text-slate-600 dark:text-slate-300 outline-none resize-none h-16"
                      placeholder={translations[language].common.note_content || "Isi catatan disini..."}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                  />
                  <div className="flex justify-end gap-2">
                      {editingNote && (
                          <button onClick={() => { setEditingNote(null); setNoteTitle(''); setNoteContent(''); }} className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2">{translations[language].common.cancel || 'Batal'}</button>
                      )}
                      <button onClick={saveNote} className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors shadow-sm active:scale-95">
                          <Icons.plus /> {editingNote ? (translations[language].common.update || 'Update') : (translations[language].common.save || 'Simpan')}
                      </button>
                  </div>
              </div>

              {/* List */}
              <div className="flex-grow overflow-y-auto scrollbar-hide space-y-3 pr-1">
                  {sortedNotes.length === 0 && <div className="h-full flex items-center justify-center text-slate-400 text-xs">{translations[language].common.no_notes || 'Belum ada catatan'}</div>}
                  {sortedNotes.map(note => (
                      <div key={note.noteId} onClick={() => startEditNote(note)} className="bg-yellow-50 dark:bg-slate-800 p-3 rounded-xl border border-yellow-100 dark:border-slate-700 relative group transition-all hover:shadow-sm cursor-pointer">
                          <div className="flex justify-between items-start mb-1">
                              <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200 line-clamp-1">{note.title}</h5>
                              <span className="text-[10px] text-slate-400">{new Date(note.timestamp).toLocaleDateString('id-ID')}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap line-clamp-3">{note.content}</p>
                          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 dark:bg-slate-900/80 p-1 rounded-md shadow-sm" onClick={e => e.stopPropagation()}>
                              <button onClick={() => togglePinNote(note.noteId)}><Icons.pin active={note.pinned} /></button>
                              <button onClick={() => deleteNote(note.noteId)}><Icons.trash /></button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>

          {/* CALENDAR WIDGET */}
          <div className={`bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex-col h-[500px] ${activeMobileTab === 'all' || activeMobileTab === 'calendar' ? 'flex' : 'hidden md:flex'}`}>
              <div className="flex items-center justify-between mb-4">
                  <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><Icons.chevronLeft /></button>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
                      <Icons.calendar /> {viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </h4>
                  <button onClick={() => changeMonth(1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><Icons.chevronRight /></button>
              </div>
              
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {['M','S','S','R','K','J','S'].map((d,i) => (
                      <span key={i} className="text-[10px] font-bold text-slate-400">{d}</span>
                  ))}
              </div>
              
              <div className="grid grid-cols-7 gap-1 auto-rows-fr flex-grow">
                  {getDaysInMonth(viewDate).map((day, idx) => {
                      if (!day) return <div key={idx} className="aspect-square"></div>;
                      
                      const dStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
                      const hasEvent = calendarData.some(c => c.date === dStr && c.schedule.length > 0);
                      const today = new Date();
                      const isToday = day.getDate() === today.getDate() && day.getMonth() === today.getMonth() && day.getFullYear() === today.getFullYear();

                      return (
                          <button 
                            key={idx}
                            onClick={() => setSelectedDateModal(dStr)}
                            className={`aspect-square flex flex-col items-center justify-center rounded-lg text-xs font-medium transition-all relative group 
                                ${isToday 
                                    ? 'bg-emerald-600 text-white shadow-md' 
                                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-slate-700'
                                }`}
                          >
                              {day.getDate()}
                              {hasEvent && (
                                <span className={`w-1.5 h-1.5 rounded-full mt-1 ${isToday ? 'bg-white' : 'bg-emerald-500'}`}></span>
                              )}
                          </button>
                      )
                  })}
              </div>
          </div>

          {/* TO-DO WIDGET */}
          <div className={`bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex-col h-[500px] ${activeMobileTab === 'all' || activeMobileTab === 'todos' ? 'flex' : 'hidden md:flex'}`}>
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span> {translations[language].common.todos || 'To-Do List'} ({todos.filter(t => !t.completed).length})
                  </h4>
              </div>

              {/* Input */}
              <div className="space-y-2 mb-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                  <div className="flex gap-2">
                      <input 
                          className="flex-grow bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 dark:text-white transition-all"
                          placeholder={translations[language].common.todo_name || "Nama Tugas..."}
                          value={todoTitle}
                          onChange={(e) => setTodoTitle(e.target.value)}
                      />
                  </div>
                  <div className="flex justify-end pt-1">
                      <button onClick={() => addTodo()} className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors shadow-sm active:scale-95">
                          <Icons.plus /> {translations[language].common.add || 'Tambah'}
                      </button>
                  </div>
              </div>

              {/* List */}
              <div className="flex-grow overflow-y-auto scrollbar-hide space-y-2 pr-1">
                  {sortedTodos.length === 0 && <div className="h-full flex items-center justify-center text-slate-400 text-xs">{translations[language].common.all_tasks_done || 'Semua tugas selesai!'}</div>}
                  {sortedTodos.map(todo => (
                      <div key={todo.todoId} className={`p-3 rounded-xl border transition-all hover:shadow-sm ${todo.completed ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700'}`}>
                          <div className="flex items-start gap-3">
                              <button 
                                  onClick={() => toggleTodo(todo.todoId)}
                                  className={`flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-colors mt-0.5 ${todo.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500'}`}
                              >
                                  {todo.completed && <Icons.check />}
                              </button>
                              
                              <div className="flex-grow min-w-0">
                                  {editingTodoId === todo.todoId ? (
                                      <div className="flex items-center gap-2">
                                          <input 
                                              value={tempTodoTitle} 
                                              onChange={(e) => setTempTodoTitle(e.target.value)}
                                              className="flex-grow bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded text-xs outline-none border border-blue-400"
                                              autoFocus
                                              onBlur={() => saveEditTodo(todo.todoId)}
                                              onKeyDown={(e) => e.key === 'Enter' && saveEditTodo(todo.todoId)}
                                          />
                                      </div>
                                  ) : (
                                      <div className="flex justify-between items-start group">
                                          <h5 className={`text-xs font-bold truncate ${todo.completed ? 'text-slate-500 line-through' : 'text-slate-700 dark:text-slate-200'}`}>{todo.title}</h5>
                                          <div className="flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                              <button onClick={() => startEditTodo(todo)}><Icons.edit /></button>
                                              <button onClick={() => togglePinTodo(todo.todoId)}><Icons.pin active={todo.pinned} /></button>
                                              <button onClick={() => deleteTodo(todo.todoId)} className="text-slate-300 hover:text-red-500"><Icons.trash /></button>
                                          </div>
                                      </div>
                                  )}
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </div>

      {/* CALENDAR MODAL */}
      {selectedDateModal && (
          <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-fast" onClick={() => setSelectedDateModal(null)}>
              <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl shadow-2xl p-6 relative animate-slide-in-up" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setSelectedDateModal(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><Icons.close /></button>
                  
                  <div className="text-center mb-6">
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-lora">
                          {new Date(selectedDateModal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </h3>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider mt-1">{translations[language].common.daily_agenda || 'Agenda Harian'}</p>
                  </div>

                  {/* List Events */}
                  <div className="space-y-3 mb-6 max-h-48 overflow-y-auto scrollbar-hide">
                      {activeDateEvents.length === 0 ? (
                          <p className="text-center text-sm text-slate-400 italic py-4">{translations[language].common.no_agenda || 'Belum ada agenda.'}</p>
                      ) : (
                          activeDateEvents.map(ev => (
                              <div key={ev.scheduleId} className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border-l-4 border-emerald-500 flex justify-between items-start group">
                                  <div>
                                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mb-0.5">{ev.time}</span>
                                      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">{ev.title}</h4>
                                      {ev.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{ev.description}</p>}
                                  </div>
                                  <button onClick={() => deleteSchedule(selectedDateModal, ev.scheduleId)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Icons.trash /></button>
                              </div>
                          ))
                      )}
                  </div>

                  {/* Add Form */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <h4 className="text-xs font-bold text-slate-500 mb-3 uppercase">{translations[language].common.add_agenda || 'Tambah Agenda'}</h4>
                      <div className="space-y-2">
                          <div className="flex gap-2">
                              <input type="time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} className="w-20 px-2 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-emerald-500" />
                              <input type="text" placeholder={translations[language].common.note_title || "Judul..."} value={scheduleTitle} onChange={e => setScheduleTitle(e.target.value)} className="flex-grow px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-emerald-500" />
                          </div>
                          <input type="text" placeholder={translations[language].common.note_content || "Keterangan..."} value={scheduleDesc} onChange={e => setScheduleDesc(e.target.value)} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-emerald-500" />
                          <button onClick={addSchedule} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-xs font-bold shadow-sm transition-colors active:scale-95">
                              {translations[language].common.save || 'Simpan Agenda'}
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default DashboardWidgets;
