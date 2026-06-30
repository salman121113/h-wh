import { useState } from 'react';
import { Search, Globe } from 'lucide-react';
import AppBar from '../components/AppBar';
import { countries } from '../data/countries';
import { motion, AnimatePresence } from 'motion/react';

export default function WorldInfo() {
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  const filteredCountries = countries.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.capital.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      <AppBar title="World Information" showBack />
      
      <div className="p-4 bg-white dark:bg-slate-900 shadow-sm sticky top-16 z-20">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search country or capital..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredCountries.map((country) => (
          <motion.div
            layout
            key={country.name}
            onClick={() => setSelectedCountry(selectedCountry === country.name ? null : country.name)}
            className={`overflow-hidden bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-all ${
              selectedCountry === country.name ? 'ring-2 ring-emerald-500' : ''
            }`}
          >
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-4xl">{country.flag}</span>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{country.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{country.capital}</p>
                </div>
              </div>
              <div className="text-xs font-bold text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded">
                {country.continent}
              </div>
            </div>

            <AnimatePresence>
              {selectedCountry === country.name && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-4 pb-4 border-t border-slate-50 dark:border-slate-700 pt-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Currency</p>
                      <p className="font-medium text-slate-700 dark:text-slate-200">{country.currency}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Population</p>
                      <p className="font-medium text-slate-700 dark:text-slate-200">{country.population}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}

        {filteredCountries.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Globe size={48} className="mb-2 opacity-20" />
            <p>No countries found</p>
          </div>
        )}
      </div>
    </div>
  );
}
