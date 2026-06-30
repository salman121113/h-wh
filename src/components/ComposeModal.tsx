import React, { useState, useEffect, useRef } from 'react';
import { X, Minimize2, Maximize2, Send, Trash2 } from 'lucide-react';
import { ACCENT_THEMES } from '../types';

interface ComposeModalProps {
  onClose: () => void;
  onSend: (to: string, subject: string, body: string, draftId?: string) => Promise<void>;
  onSaveDraft: (to: string, subject: string, body: string, draftId?: string) => Promise<string | undefined>;
  initialTo?: string;
  initialSubject?: string;
  initialBody?: string;
  initialDraftId?: string;
  signature?: string;
  accentColor?: string;
}

export default function ComposeModal({
  onClose,
  onSend,
  onSaveDraft,
  initialTo = '',
  initialSubject = '',
  initialBody = '',
  initialDraftId,
  signature = '',
  accentColor = 'blue'
}: ComposeModalProps) {
  const [to, setTo] = useState(initialTo);
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(() => {
    if (initialBody) return initialBody;
    if (signature) return `\n\n--\n${signature}`;
    return '';
  });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isSending, setIsSending] = useState(false);
  
  // Track draft ID for updating existing drafts during auto-save
  const [draftId, setDraftId] = useState<string | undefined>(initialDraftId);
  const [draftStatus, setDraftStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  const theme = ACCENT_THEMES[accentColor] || ACCENT_THEMES.blue;


  // Trigger auto-save when contents change
  useEffect(() => {
    // Only auto-save if we have some content (either to, subject or body)
    if (!to && !subject && !body) return;

    setDraftStatus('saving');
    
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        const id = await onSaveDraft(to, subject, body, draftId);
        if (id) {
          setDraftId(id);
        }
        setDraftStatus('saved');
      } catch (err) {
        console.error('Draft auto-save failed:', err);
        setDraftStatus('idle');
      }
    }, 2000); // Save draft after 2 seconds of typing pause

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [to, subject, body]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!to.trim()) {
      alert('Please specify a recipient ("To").');
      return;
    }
    
    setIsSending(true);
    try {
      await onSend(to, subject, body, draftId);
      onClose();
    } catch (err) {
      console.error('Failed to send message:', err);
      alert('Failed to send email. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Discard this draft?')) {
      onClose();
    }
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-0 right-12 w-80 bg-slate-800 text-white rounded-t-xl shadow-2xl flex items-center justify-between px-4 py-3.5 z-50 select-none border border-slate-700">
        <span className="text-sm font-semibold truncate max-w-[180px]">
          {subject || '(No Subject)'}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button 
            onClick={() => setIsMinimized(false)}
            className="p-1 hover:bg-slate-700 rounded transition-colors cursor-pointer"
            title="Expand"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-slate-700 rounded transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 right-0 sm:right-12 w-full sm:w-[540px] h-full sm:h-[500px] bg-white sm:rounded-t-2xl shadow-2xl flex flex-col z-50 border border-slate-200 select-text animate-in slide-in-from-bottom duration-200">
      {/* Header bar */}
      <div className="bg-slate-50 px-4 py-3.5 sm:rounded-t-2xl flex items-center justify-between border-b border-slate-100 select-none">
        <span className="text-sm font-semibold text-slate-700">New Message</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1.5 hover:bg-slate-200/60 rounded-lg text-slate-500 transition-colors cursor-pointer focus:outline-none"
            title="Minimize"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200/60 rounded-lg text-slate-500 transition-colors cursor-pointer focus:outline-none"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Form content */}
      <form onSubmit={handleSend} className="flex-1 flex flex-col overflow-hidden">
        {/* Recipient Input */}
        <div className="flex items-center px-4 border-b border-slate-100 h-11 gap-2 text-sm">
          <span className="text-slate-400 shrink-0 font-medium">To</span>
          <input
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-slate-800 placeholder-slate-300"
            required
            placeholder="recipients@example.com"
          />
        </div>

        {/* Subject Input */}
        <div className="flex items-center px-4 border-b border-slate-100 h-11 gap-2 text-sm">
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="flex-1 bg-transparent border-none outline-none text-slate-800 placeholder-slate-300"
          />
        </div>

        {/* Email Body TextArea */}
        <div className="flex-1 p-4 overflow-y-auto">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full h-full bg-transparent border-none outline-none resize-none text-sm text-slate-800 placeholder-slate-300"
            placeholder="Compose your email..."
          />
        </div>

        {/* Footer actions */}
        <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isSending}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm transition-all cursor-pointer focus:outline-none ${
                isSending
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : `${theme.bg} ${theme.hoverBg} hover:shadow text-white`
              }`}
            >
              <span>{isSending ? 'Sending...' : 'Send'}</span>
              <Send className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Draft status indicator */}
            {draftStatus === 'saving' && (
              <span className="text-xs text-slate-400 italic">Saving draft...</span>
            )}
            {draftStatus === 'saved' && (
              <span className="text-xs text-slate-400 font-medium">Draft saved</span>
            )}

            <button
              type="button"
              onClick={handleDelete}
              className="p-2 hover:bg-red-50 hover:text-red-600 rounded-lg text-slate-400 transition-colors cursor-pointer focus:outline-none"
              title="Discard draft"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
