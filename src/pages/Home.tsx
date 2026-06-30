import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Gamepad2, 
  Globe, 
  Send, 
  MessageSquare, 
  StickyNote, 
  Settings,
  ShieldAlert
} from 'lucide-react';
import AppBar from '../components/AppBar';

const menuItems = [
  { id: 'games', title: 'Local Game Data', icon: Gamepad2, path: '/games', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' },
  { id: 'world', title: 'World Information', icon: Globe, path: '/world', color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
  { id: 'telegram', title: 'Telegram Sender', icon: Send, path: '/sender/telegram', color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400' },
  { id: 'whatsapp', title: 'WhatsApp Sender', icon: MessageSquare, path: '/sender/whatsapp', color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' },
  { id: 'notes', title: 'My Notes', icon: StickyNote, path: '/notes', color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' },
  { id: 'settings', title: 'Settings', icon: Settings, path: '/settings', color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemAnim = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
};

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      <AppBar title="Virus" />
      
      <div className="flex flex-col items-center pt-8 pb-4">
        <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-lg mb-4">
          <ShieldAlert size={48} className="text-white" />
        </div>
        <h2 className="text-2xl font-bold dark:text-white">VIRUS</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Professional Companion</p>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-4 p-4"
      >
        {menuItems.map((item) => (
          <motion.button
            key={item.id}
            variants={itemAnim}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(item.path)}
            className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
          >
            <div className={`p-3 rounded-xl ${item.color} mb-3`}>
              <item.icon size={28} />
            </div>
            <span className="text-sm font-semibold text-center dark:text-slate-200">
              {item.title}
            </span>
          </motion.button>
        ))}
      </motion.div>

      <div className="mt-auto p-6 text-center text-xs text-slate-400 uppercase tracking-widest">
        Offline Mode Active
      </div>
    </div>
  );
}
