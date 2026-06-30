import { useState } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import AppBar from '../components/AppBar';
import { games } from '../data/games';
import { motion } from 'motion/react';

export default function GameData() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = Array.from(new Set(games.map(g => g.category)));
  
  const filteredGames = games.filter(game => {
    const matchesSearch = game.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !selectedCategory || game.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      <AppBar title="Local Game Data" showBack />
      
      <div className="p-4 bg-white dark:bg-slate-900 shadow-sm border-b dark:border-slate-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search games..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
          />
        </div>

        <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-none">
          <button 
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              !selectedCategory ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredGames.map((game) => (
          <motion.div
            layout
            key={game.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-between group cursor-pointer active:scale-95 transition-transform"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-indigo-500 uppercase tracking-tighter">{game.category}</span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs font-medium text-amber-500">★ {game.rating}</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">{game.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{game.description}</p>
            </div>
            <ChevronRight className="text-slate-300 group-hover:text-indigo-500 transition-colors" size={20} />
          </motion.div>
        ))}

        {filteredGames.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Gamepad2 size={48} className="mb-2 opacity-20" />
            <p>No games found</p>
          </div>
        )}
      </div>
    </div>
  );
}

import { Gamepad2 } from 'lucide-react';
