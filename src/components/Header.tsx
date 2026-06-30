import React, { useState } from 'react';
import { Menu, Search, Settings, HelpCircle, LogOut, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { ACCENT_THEMES } from '../types';

interface HeaderProps {
  user: any;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  onRefresh: () => void;
  onLogout: () => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  onSettingsClick: () => void;
  onHelpClick: () => void;
  accentColor?: string;
}

export default function Header({
  user,
  searchTerm,
  onSearchChange,
  onRefresh,
  onLogout,
  isSidebarOpen,
  setSidebarOpen,
  onSettingsClick,
  onHelpClick,
  accentColor = 'blue'
}: HeaderProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const theme = ACCENT_THEMES[accentColor] || ACCENT_THEMES.blue;

  return (
    <header className="flex items-center justify-between px-4 border-b border-slate-200 bg-white h-16 sticky top-0 z-50">
      {/* Left side: Menu icon & Logo */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!isSidebarOpen)}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer text-slate-600 focus:outline-none"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2.5 select-none">
          {/* Authentic-looking Gmail logo representation */}
          <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4Z" fill="#F2F2F2"/>
              <path d="M22 6V8.5L12 14.5L2 8.5V6C2 4.9 2.9 4 4 4H20C21.1 4 22 4.9 22 6Z" fill="#EA4335"/>
              <path d="M2 18V8.5L12 14.5L22 8.5V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18Z" fill="#34A853" fillOpacity="0.1"/>
              <path d="M2 8.5V18C2 19.1 2.9 20 4 20H7V11L2 8.5Z" fill="#34A853"/>
              <path d="M22 8.5V18C22 19.1 21.1 20 20 20H17V11L22 8.5Z" fill="#4285F4"/>
              <path d="M12 14.5L7 11V20H17V11L12 14.5Z" fill="#FBBC05"/>
            </svg>
          </div>
          <span className="font-bold text-base sm:text-xl text-slate-800 tracking-tight whitespace-nowrap">NIPA MAIL</span>
        </div>
      </div>

      {/* Middle: Search bar */}
      <div className="flex-1 max-w-2xl mx-1 sm:mx-4">
        <div className={`flex items-center bg-slate-100 hover:bg-slate-50 focus-within:bg-white focus-within:ring-2 focus-within:ring-offset-1 px-2 sm:px-4 py-1.5 sm:py-2 rounded-xl border border-transparent transition-all duration-150 shadow-sm focus-within:shadow`}>
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 mr-2 sm:mr-3 shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 text-xs sm:text-sm h-6 sm:h-7"
          />
          <button 
            className="p-1 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors shrink-0"
            title="Search options"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Right side: Actions & User Menu */}
      <div className="flex items-center gap-1 sm:gap-3">
        <button
          onClick={onRefresh}
          className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors cursor-pointer focus:outline-none"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <button
          onClick={onHelpClick}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors focus:outline-none cursor-pointer"
          title="Support"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        <button
          onClick={onSettingsClick}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors focus:outline-none cursor-pointer"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>

        {/* User profile dropdown container */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className={`flex items-center justify-center w-9 h-9 rounded-full ${theme.bg} text-white font-medium hover:opacity-90 select-none overflow-hidden border-2 border-white ring-1 ring-slate-200 shadow-sm focus:outline-none`}
          >
            {user?.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || "User"} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            ) : (
              <span className="text-sm uppercase font-semibold">{user?.email?.charAt(0) || 'U'}</span>
            )}
          </button>

          {showProfileMenu && (
            <>
              {/* Overlay click catcher */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowProfileMenu(false)}
              />
              
              {/* Profile Card Dialog */}
              <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl py-6 px-5 z-50 text-center animate-in fade-in slide-in-from-top-2 duration-150">
                <p className="text-xs text-slate-400 mb-4">{user?.email}</p>
                
                <div className="flex flex-col items-center">
                  <div className={`w-20 h-20 rounded-full ${theme.bg} text-white flex items-center justify-center font-semibold text-2xl mb-3 shadow-inner overflow-hidden border`}>
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName || "User"} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      <span className="uppercase">{user?.email?.charAt(0) || 'U'}</span>
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-800 text-lg">
                    {user?.displayName || "Google User"}
                  </h3>
                  <p className="text-sm text-slate-500 font-mono mt-0.5">{user?.email}</p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5 flex justify-center">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onLogout();
                    }}
                    className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-full text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-red-600 transition-all cursor-pointer shadow-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
