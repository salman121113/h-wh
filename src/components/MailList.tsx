import React from 'react';
import { ParsedEmail, MailFolder, ACCENT_THEMES } from '../types';
import { 
  Star, 
  Trash2, 
  Mail, 
  MailOpen, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  AlertCircle,
  Inbox,
  Tag,
  Users
} from 'lucide-react';

interface MailListProps {
  emails: ParsedEmail[];
  selectedEmailIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onEmailClick: (email: ParsedEmail) => void;
  onToggleStar: (email: ParsedEmail, e: React.MouseEvent) => void;
  onDeleteEmails: (ids: string[], e?: React.MouseEvent) => void;
  onMarkReadStatus: (ids: string[], isRead: boolean, e?: React.MouseEvent) => void;
  folder: MailFolder | null;
  isLoading: boolean;
  onRefresh: () => void;
  onNextPage: () => void;
  onPrevPage: () => void;
  hasMore: boolean;
  hasPrev: boolean;
  pageIndex: number;
  emailsPerPage: number;
  density?: 'comfortable' | 'cozy' | 'compact';
  activeTab?: 'primary' | 'promotions' | 'social';
  onTabChange?: (tab: 'primary' | 'promotions' | 'social') => void;
  totalCount?: number | null;
  accentColor?: string;
}

export default function MailList({
  emails,
  selectedEmailIds,
  onToggleSelect,
  onToggleSelectAll,
  onEmailClick,
  onToggleStar,
  onDeleteEmails,
  onMarkReadStatus,
  folder,
  isLoading,
  onRefresh,
  onNextPage,
  onPrevPage,
  hasMore,
  hasPrev,
  pageIndex,
  emailsPerPage,
  density = 'comfortable',
  activeTab = 'primary',
  onTabChange,
  totalCount = null,
  accentColor = 'blue'
}: MailListProps) {

  const theme = ACCENT_THEMES[accentColor] || ACCENT_THEMES.blue;

  const getPaddingClass = () => {
    if (density === 'comfortable') return 'py-4 md:py-3.5';
    if (density === 'compact') return 'py-1.5 md:py-1';
    return 'py-3 md:py-2.5';
  };

  // If onTabChange is provided, we use the raw emails list from API directly (since it is already filtered by API).
  // Otherwise we split client-side.
  const isServerSideTabs = !!onTabChange;
  const primaryEmails = isServerSideTabs ? emails : emails.filter((_, idx) => idx % 3 !== 1 && idx % 3 !== 2);
  const promoEmails = isServerSideTabs ? [] : emails.filter((_, idx) => idx % 3 === 1);
  const socialEmails = isServerSideTabs ? [] : emails.filter((_, idx) => idx % 3 === 2);

  const displayedEmails = (folder === 'INBOX' && !isServerSideTabs)
    ? (activeTab === 'primary' ? primaryEmails : activeTab === 'promotions' ? promoEmails : socialEmails)
    : emails;

  const allSelected = displayedEmails.length > 0 && displayedEmails.every(e => selectedEmailIds.has(e.id));
  const someSelected = displayedEmails.length > 0 && displayedEmails.some(e => selectedEmailIds.has(e.id)) && !allSelected;

  const handleSelectAllChange = () => {
    onToggleSelectAll();
  };

  const selectedCount = selectedEmailIds.size;

  // Pagination display values
  const startItem = pageIndex * emailsPerPage + 1;
  const endItem = Math.min(startItem + displayedEmails.length - 1, totalCount !== null ? totalCount : startItem + displayedEmails.length - 1);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col bg-white overflow-hidden h-[calc(100vh-4rem)]">
        {/* Skeleton Action Bar */}
        <div className="h-12 border-b border-slate-100 px-4 flex items-center justify-between">
          <div className="w-1/3 h-5 bg-slate-100 animate-pulse rounded" />
          <div className="w-20 h-5 bg-slate-100 animate-pulse rounded" />
        </div>
        {/* Skeleton Rows */}
        <div className="flex-1 overflow-y-auto">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex items-center px-4 py-3.5 border-b border-slate-100 gap-4">
              <div className="w-4 h-4 bg-slate-100 animate-pulse rounded shrink-0" />
              <div className="w-4 h-4 bg-slate-100 animate-pulse rounded shrink-0" />
              <div className="w-28 h-4 bg-slate-100 animate-pulse rounded shrink-0" />
              <div className="flex-1 h-4 bg-slate-100 animate-pulse rounded" />
              <div className="w-14 h-4 bg-slate-100 animate-pulse rounded shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden h-[calc(100vh-4rem)]">
      {/* Top action bar */}
      <div className="h-12 border-b border-slate-100 px-4 flex items-center justify-between shrink-0 select-none bg-white">
        <div className="flex items-center gap-3">
          <label className="flex items-center justify-center p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={allSelected}
              ref={el => {
                if (el) el.indeterminate = someSelected;
              }}
              onChange={handleSelectAllChange}
              className={`w-4 h-4 rounded border-slate-300 ${theme.text} focus:ring-1 ${theme.focusRing} cursor-pointer`}
            />
          </label>
          
          <button
            onClick={onRefresh}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer focus:outline-none"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {selectedCount > 0 && (
            <div className="flex items-center gap-1 border-l border-slate-200 pl-3 animate-in fade-in duration-100">
              <span className="text-xs text-slate-500 font-medium mr-2">
                {selectedCount} selected
              </span>
              <button
                onClick={(e) => onDeleteEmails(Array.from(selectedEmailIds), e)}
                className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg text-slate-600 cursor-pointer focus:outline-none"
                title="Delete selected"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => onMarkReadStatus(Array.from(selectedEmailIds), true, e)}
                className={`p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer focus:outline-none`}
                title="Mark as read"
              >
                <MailOpen className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => onMarkReadStatus(Array.from(selectedEmailIds), false, e)}
                className={`p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer focus:outline-none`}
                title="Mark as unread"
              >
                <Mail className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {displayedEmails.length > 0 && (
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              {startItem}-{endItem} of {totalCount !== null ? totalCount : displayedEmails.length}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                onClick={onPrevPage}
                disabled={!hasPrev}
                className={`p-1.5 rounded-lg focus:outline-none ${
                  hasPrev ? 'hover:bg-slate-100 text-slate-700 cursor-pointer' : 'text-slate-300 cursor-not-allowed'
                }`}
                title="Newer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={onNextPage}
                disabled={!hasMore}
                className={`p-1.5 rounded-lg focus:outline-none ${
                  hasMore ? 'hover:bg-slate-100 text-slate-700 cursor-pointer' : 'text-slate-300 cursor-not-allowed'
                }`}
                title="Older"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tabs Row for Inbox Folder */}
      {folder === 'INBOX' && (
        <div className="flex border-b border-slate-100 shrink-0 bg-white overflow-x-auto no-scrollbar">
          <button
            onClick={() => onTabChange ? onTabChange('primary') : null}
            className={`flex items-center gap-3 px-6 py-3.5 border-b-2 font-semibold text-sm transition-all cursor-pointer shrink-0 ${
              activeTab === 'primary'
                ? `border-b-2 ${theme.border} ${theme.text}`
                : 'border-transparent text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Inbox className={`w-4 h-4 ${activeTab === 'primary' ? theme.text : 'text-slate-400'}`} />
            <span>Primary</span>
            {isServerSideTabs ? null : primaryEmails.length > 0 && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                activeTab === 'primary' ? `${theme.bgLight} ${theme.textDark}` : 'bg-slate-100 text-slate-500'
              }`}>
                {primaryEmails.length}
              </span>
            )}
          </button>
          <button
            onClick={() => onTabChange ? onTabChange('promotions') : null}
            className={`flex items-center gap-3 px-6 py-3.5 border-b-2 font-semibold text-sm transition-all cursor-pointer shrink-0 ${
              activeTab === 'promotions'
                ? `border-b-2 ${theme.border} ${theme.text}`
                : 'border-transparent text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Tag className={`w-4 h-4 ${activeTab === 'promotions' ? theme.text : 'text-slate-400'}`} />
            <span>Promotions</span>
            {isServerSideTabs ? null : promoEmails.length > 0 && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                activeTab === 'promotions' ? `${theme.bgLight} ${theme.textDark}` : 'bg-slate-100 text-slate-500'
              }`}>
                {promoEmails.length}
              </span>
            )}
          </button>
          <button
            onClick={() => onTabChange ? onTabChange('social') : null}
            className={`flex items-center gap-3 px-6 py-3.5 border-b-2 font-semibold text-sm transition-all cursor-pointer shrink-0 ${
              activeTab === 'social'
                ? `border-b-2 ${theme.border} ${theme.text}`
                : 'border-transparent text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Users className={`w-4 h-4 ${activeTab === 'social' ? theme.text : 'text-slate-400'}`} />
            <span>Social</span>
            {isServerSideTabs ? null : socialEmails.length > 0 && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                activeTab === 'social' ? `${theme.bgLight} ${theme.textDark}` : 'bg-slate-100 text-slate-500'
              }`}>
                {socialEmails.length}
              </span>
            )}
          </button>
        </div>
      )}


      {/* Email rows list */}
      <div className="flex-1 overflow-y-auto">
        {displayedEmails.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4 shadow-inner">
              <Inbox className="w-10 h-10" />
            </div>
            <h3 className="font-semibold text-slate-700 text-lg mb-1">
              Your {folder ? folder.charAt(0) + folder.slice(1).toLowerCase() : 'Selected Label'} folder is empty
            </h3>
            <p className="text-sm text-slate-400 max-w-sm">
              Any emails belonging to this category will show up here. You're completely up to date!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {displayedEmails.map((email) => {
              const isSelected = selectedEmailIds.has(email.id);
              return (
                <div
                  key={email.id}
                  className={`group flex flex-col md:flex-row md:items-center px-4 ${getPaddingClass()} hover:shadow-md cursor-pointer transition-all relative border-b border-slate-100 ${
                    email.isUnread ? `${theme.bgLight}/10 font-semibold` : 'bg-white'
                  } ${isSelected ? `${theme.bgLight}/40` : ''}`}
                  onClick={() => onEmailClick(email)}
                >
                  {/* Controls & Date Header on Mobile */}
                  <div className="flex items-center justify-between w-full md:w-14 shrink-0 mb-1.5 md:mb-0" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1.5">
                      <label className="p-1 hover:bg-slate-100 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(email.id)}
                          className={`w-4 h-4 rounded border-slate-300 ${theme.text} focus:ring-1 ${theme.focusRing} cursor-pointer`}
                        />
                      </label>
                      <button
                        onClick={(e) => onToggleStar(email, e)}
                        className="p-1 hover:bg-slate-100 rounded-lg focus:outline-none cursor-pointer"
                        title={email.isStarred ? 'Unstar' : 'Star'}
                      >
                        <Star
                          className={`w-4.5 h-4.5 transition-transform group-hover:scale-110 ${
                            email.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300 hover:text-slate-400'
                          }`}
                        />
                      </button>
                    </div>
                    
                    {/* Date badge on mobile */}
                    <span className="text-[11px] text-slate-400 font-medium md:hidden">{email.date}</span>
                  </div>

                  {/* Sender Name */}
                  <div className="w-full md:w-48 shrink-0 truncate pr-4 mb-0.5 md:mb-0">
                    <span className={`text-sm tracking-tight ${email.isUnread ? 'font-bold text-slate-900' : 'text-slate-600'}`}>
                      {email.fromName}
                    </span>
                  </div>

                  {/* Subject + Snippet preview */}
                  <div className="flex-1 min-w-0 truncate pr-4">
                    <div className="flex flex-col md:flex-row md:items-baseline md:truncate text-xs sm:text-sm">
                      <span className={`leading-none truncate md:mr-2 ${email.isUnread ? 'font-bold text-slate-900' : 'text-slate-700'}`}>
                        {email.subject}
                      </span>
                      <span className="text-slate-400 font-normal truncate mt-0.5 md:mt-0">
                        {email.snippet}
                      </span>
                    </div>
                  </div>

                  {/* Hover Quick Action Buttons */}
                  <div 
                    className="absolute right-4 md:right-14 top-1/2 -translate-y-1/2 bg-transparent hidden group-hover:flex items-center gap-1 px-1 z-20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex bg-white shadow-md border border-slate-150 rounded-xl p-1 gap-1">
                      <button
                        onClick={(e) => onDeleteEmails([email.id], e)}
                        className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg text-slate-500 cursor-pointer focus:outline-none"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => onMarkReadStatus([email.id], !email.isUnread, e)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer focus:outline-none"
                        title={email.isUnread ? 'Mark as read' : 'Mark as unread'}
                      >
                        {email.isUnread ? (
                          <MailOpen className="w-4 h-4" />
                        ) : (
                          <Mail className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Date column on desktop */}
                  <div className="hidden md:block w-20 shrink-0 text-right text-xs text-slate-400 font-medium group-hover:opacity-0 transition-opacity">
                    {email.date}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
