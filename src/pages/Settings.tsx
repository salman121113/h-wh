import { useState, useEffect } from 'react';
import { Moon, Sun, Info, ShieldCheck, User, ChevronRight } from 'lucide-react';
import AppBar from '../components/AppBar';

export default function Settings() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check initial state
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const newVal = !isDark;
    setIsDark(newVal);
    if (newVal) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      <AppBar title="Settings" showBack />
      
      <div className="p-4 space-y-6">
        <section>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-2">Personalization</h3>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div 
              onClick={toggleTheme}
              className="p-4 flex items-center justify-between cursor-pointer active:bg-slate-50 dark:active:bg-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isDark ? 'bg-indigo-900/30 text-indigo-400' : 'bg-amber-100 text-amber-600'}`}>
                  {isDark ? <Moon size={20} /> : <Sun size={20} />}
                </div>
                <span className="font-semibold dark:text-white">Dark Mode</span>
              </div>
              <div className={`w-12 h-6 rounded-full relative transition-colors ${isDark ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${isDark ? 'left-7' : 'left-1'}`} />
              </div>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-2">App Details</h3>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden divide-y divide-slate-50 dark:divide-slate-700">
            <div className="p-4 flex items-center justify-between cursor-pointer active:bg-slate-50 dark:active:bg-slate-700 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Info size={20} />
                </div>
                <span className="font-semibold dark:text-white">App Version</span>
              </div>
              <span className="text-sm text-slate-400">2.4.0-Evolution</span>
            </div>

            <div className="p-4 flex items-center justify-between cursor-pointer active:bg-slate-50 dark:active:bg-slate-700 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <ShieldCheck size={20} />
                </div>
                <span className="font-semibold dark:text-white">Privacy Policy</span>
              </div>
              <ChevronRight size={18} className="text-slate-300" />
            </div>

            <div className="p-4 flex items-center justify-between cursor-pointer active:bg-slate-50 dark:active:bg-slate-700 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                  <User size={20} />
                </div>
                <span className="font-semibold dark:text-white">About Developer</span>
              </div>
              <ChevronRight size={18} className="text-slate-300" />
            </div>
          </div>
        </section>

        <div className="pt-12 text-center pb-8">
          <p className="text-sm font-bold text-indigo-500 tracking-widest uppercase">Virus Applet</p>
          <p className="text-xs text-slate-400 mt-1">© 2026 Professional Solutions</p>
        </div>
      </div>
    </div>
  );
}
