import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Menu } from 'lucide-react';
import { motion } from 'motion/react';

interface AppBarProps {
  title: string;
  showBack?: boolean;
}

export default function AppBar({ title, showBack }: AppBarProps) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex items-center h-16 px-4 bg-indigo-600 dark:bg-indigo-700 text-white shadow-md">
      {showBack ? (
        <button 
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors"
          aria-label="Back"
        >
          <ArrowLeft size={24} />
        </button>
      ) : (
        <div className="p-2 -ml-2">
          <Menu size={24} />
        </div>
      )}
      <h1 className="ml-2 text-xl font-semibold tracking-tight truncate">{title}</h1>
    </header>
  );
}
