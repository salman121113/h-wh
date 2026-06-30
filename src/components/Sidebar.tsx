import React from 'react';
import { MailFolder, ACCENT_THEMES } from '../types';
import { 
  Inbox, 
  Star, 
  Send, 
  File, 
  Trash2, 
  AlertOctagon, 
  Bookmark, 
  Plus,
  Calendar,
  Lightbulb,
  Check,
  MapPin
} from 'lucide-react';

interface SidebarProps {
  currentFolder: MailFolder | null;
  onFolderSelect: (folder: MailFolder) => void;
  unreadCounts: Record<string, number>;
  onComposeClick: () => void;
  isOpen: boolean;
  selectedLabel: string | null;
  onLabelSelect: (label: string | null) => void;
  accentColor?: string;
  activeRightTab?: 'calendar' | 'notes' | 'tasks' | 'contacts' | null;
  onRightTabToggle?: (tab: 'calendar' | 'notes' | 'tasks' | 'contacts' | null) => void;
}

interface SidebarItem {
  id: MailFolder;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  showCount?: boolean;
}

export default function Sidebar({
  currentFolder,
  onFolderSelect,
  unreadCounts,
  onComposeClick,
  isOpen,
  selectedLabel,
  onLabelSelect,
  accentColor = 'blue',
  activeRightTab = null,
  onRightTabToggle
}: SidebarProps) {
  const items: SidebarItem[] = [
    { id: 'INBOX', label: 'Inbox', icon: Inbox, showCount: true },
    { id: 'STARRED', label: 'Starred', icon: Star },
    { id: 'SENT', label: 'Sent', icon: Send },
    { id: 'DRAFT', label: 'Drafts', icon: File, showCount: true },
    { id: 'IMPORTANT', label: 'Important', icon: Bookmark },
    { id: 'SPAM', label: 'Spam', icon: AlertOctagon },
    { id: 'TRASH', label: 'Trash', icon: Trash2 },
  ];

  const theme = ACCENT_THEMES[accentColor] || ACCENT_THEMES.blue;

  if (!isOpen) return null;

  return (
    <aside className="fixed md:relative inset-y-0 left-0 top-16 md:top-auto z-40 w-60 bg-white flex flex-col py-4 px-3 select-none shrink-0 h-[calc(100vh-4rem)] overflow-y-auto border-r border-slate-150 shadow-xl md:shadow-none animate-in slide-in-from-left duration-200">
      {/* Compose Button */}
      <button
        onClick={onComposeClick}
        className={`flex items-center gap-3 ${theme.bgLight} ${theme.textDark} font-bold py-3.5 px-6 rounded-2xl mb-6 shadow-sm hover:shadow-md ${theme.bgLightHover} transition-all w-fit cursor-pointer focus:outline-none`}
      >
        <Plus className={`w-5 h-5 ${theme.text}`} strokeWidth={2.5} />
        <span className="text-sm">Compose</span>
      </button>

      {/* Navigation Folder List */}
      <nav className="flex flex-col gap-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = currentFolder === item.id;
          const count = unreadCounts[item.id] || 0;

          return (
            <button
              key={item.id}
              onClick={() => onFolderSelect(item.id)}
              className={`flex items-center justify-between py-2 px-4 rounded-r-full -ml-3 text-sm transition-all cursor-pointer focus:outline-none ${
                isActive
                  ? `${theme.bgLight} ${theme.textDark} font-semibold`
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-4">
                <Icon className={`w-4 h-4 ${isActive ? theme.text : 'text-slate-500 opacity-70'}`} />
                <span>{item.label}</span>
              </div>
              {item.showCount && count > 0 && (
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  isActive ? 'bg-black/10 font-semibold' : 'bg-slate-100 text-slate-500 font-medium'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* High-Fidelity Labels Section */}
      <div className="mt-8 flex flex-col gap-0.5">
        <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Labels</h3>
        <button
          onClick={() => onLabelSelect(selectedLabel === 'Work' ? null : 'Work')}
          className={`flex items-center gap-4 py-2 px-4 rounded-r-full -ml-3 transition-all cursor-pointer text-sm focus:outline-none ${
            selectedLabel === 'Work' 
              ? 'bg-emerald-50 text-emerald-800 font-semibold' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></div>
          <span>Work</span>
        </button>
        <button
          onClick={() => onLabelSelect(selectedLabel === 'Personal' ? null : 'Personal')}
          className={`flex items-center gap-4 py-2 px-4 rounded-r-full -ml-3 transition-all cursor-pointer text-sm focus:outline-none ${
            selectedLabel === 'Personal' 
              ? 'bg-purple-50 text-purple-800 font-semibold' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <div className="w-2.5 h-2.5 rounded-full bg-purple-500 shrink-0"></div>
          <span>Personal</span>
        </button>
        <button
          onClick={() => onLabelSelect(selectedLabel === 'Taxes' ? null : 'Taxes')}
          className={`flex items-center gap-4 py-2 px-4 rounded-r-full -ml-3 transition-all cursor-pointer text-sm focus:outline-none ${
            selectedLabel === 'Taxes' 
              ? 'bg-orange-50 text-orange-800 font-semibold' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <div className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0"></div>
          <span>Taxes</span>
        </button>
      </div>

      {/* Google Utilities for Mobile & Quick Access */}
      <div className="mt-8 flex flex-col gap-0.5 border-t border-slate-100 pt-4">
        <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Google Utilities</h3>
        <button
          onClick={() => onRightTabToggle?.(activeRightTab === 'calendar' ? null : 'calendar')}
          className={`flex items-center gap-4 py-2 px-4 rounded-r-full -ml-3 transition-all cursor-pointer text-sm focus:outline-none ${
            activeRightTab === 'calendar' 
              ? `${theme.bgLight} ${theme.textDark} font-semibold` 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className={`w-4 h-4 ${activeRightTab === 'calendar' ? theme.text : 'text-slate-500 opacity-70'}`} />
          <span>Calendar Plan</span>
        </button>
        <button
          onClick={() => onRightTabToggle?.(activeRightTab === 'notes' ? null : 'notes')}
          className={`flex items-center gap-4 py-2 px-4 rounded-r-full -ml-3 transition-all cursor-pointer text-sm focus:outline-none ${
            activeRightTab === 'notes' 
              ? 'bg-yellow-50 text-yellow-800 font-semibold' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Lightbulb className={`w-4 h-4 ${activeRightTab === 'notes' ? 'text-yellow-600' : 'text-slate-500 opacity-70'}`} />
          <span>Keep Notes</span>
        </button>
        <button
          onClick={() => onRightTabToggle?.(activeRightTab === 'tasks' ? null : 'tasks')}
          className={`flex items-center gap-4 py-2 px-4 rounded-r-full -ml-3 transition-all cursor-pointer text-sm focus:outline-none ${
            activeRightTab === 'tasks' 
              ? 'bg-emerald-50 text-emerald-800 font-semibold' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Check className={`w-4 h-4 ${activeRightTab === 'tasks' ? 'text-emerald-600' : 'text-slate-500 opacity-70'}`} />
          <span>Tasks Checklist</span>
        </button>
        <button
          onClick={() => onRightTabToggle?.(activeRightTab === 'contacts' ? null : 'contacts')}
          className={`flex items-center gap-4 py-2 px-4 rounded-r-full -ml-3 transition-all cursor-pointer text-sm focus:outline-none ${
            activeRightTab === 'contacts' 
              ? 'bg-red-50 text-red-800 font-semibold' 
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MapPin className={`w-4 h-4 ${activeRightTab === 'contacts' ? 'text-red-600' : 'text-slate-500 opacity-70'}`} />
          <span>Contacts Directory</span>
        </button>
      </div>

      {/* High-Fidelity Storage Bar */}
      <div className="mt-auto px-1 pt-6 pb-2 border-t border-slate-100">
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full ${theme.bg} w-[82%]`}></div>
        </div>
        <p className="text-[10px] text-slate-400 mt-2 font-medium">12.4 GB of 15 GB used</p>
      </div>
    </aside>
  );
}
