import React, { useState } from 'react';
import { X, HelpCircle, BookOpen, Key, Keyboard, HelpCircle as HelpIcon, ChevronDown, ChevronUp } from 'lucide-react';

interface HelpCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'How do I link my real Google Account to NIPA MAIL?',
    answer: 'Simply click "Sign in with Google" on the login portal. Ensure your browser allows popups so that the Google OAuth flow can complete. We request only the permissions needed to read, compose, and delete mails.'
  },
  {
    question: 'Are my composed email drafts saved?',
    answer: 'Yes! When typing inside the "New Message" compose modal, NIPA MAIL automatically synchronizes and saves your draft to your actual Gmail server every few seconds so you never lose any data.'
  },
  {
    question: 'What do the side widgets do?',
    answer: 'The widgets on the right side-rail provide easy multitasking tools: Calendar (adds tasks & schedule items), Keep Notes (keeps quick sticky notes), Tasks (manages to-do lists), and Contacts (allows saving connections and sending quick emails).'
  },
  {
    question: 'Does NIPA MAIL permanently delete emails?',
    answer: 'When you delete emails from normal folders like Inbox, they are moved to your Gmail Trash. Deleting emails while inside the "Trash" folder or "Drafts" folder will permanently delete them.'
  }
];

export default function HelpCenterModal({ isOpen, onClose }: HelpCenterModalProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md shadow-2xl z-10 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 h-[500px]">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-slate-800 text-base font-sans">NIPA MAIL Help Center</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 custom-scrollbar">
          
          {/* Section: Quick Start */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5 tracking-wider">
              <BookOpen className="w-3.5 h-3.5" />
              Quick Start User Guide
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              Welcome to <strong>NIPA MAIL</strong>, a highly responsive, modern email replica. Multi-select checkboxes allow you to perform bulk operations, and custom side integrations let you organize your daily work seamlessly.
            </p>
          </div>

          {/* Section: Frequently Asked Questions */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5 tracking-wider">
              <HelpIcon className="w-3.5 h-3.5" />
              Frequently Asked Questions
            </span>
            
            <div className="flex flex-col gap-1.5">
              {FAQS.map((faq, i) => {
                const isCurrentOpen = openFaqIndex === i;
                return (
                  <div key={i} className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                    <button
                      onClick={() => setOpenFaqIndex(isCurrentOpen ? null : i)}
                      className="w-full text-left px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none"
                    >
                      <span className="pr-4">{faq.question}</span>
                      {isCurrentOpen ? <ChevronUp className="w-3.5 h-3.5 shrink-0 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 shrink-0 text-slate-500" />}
                    </button>
                    {isCurrentOpen && (
                      <div className="px-3.5 pb-3 pt-0.5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-white">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: Keyboard Shortcuts */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5 tracking-wider">
              <Keyboard className="w-3.5 h-3.5" />
              Useful Shortcuts
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-600">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span>Compose Mail</span>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-400">C</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span>Search Focus</span>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-400">/</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span>Go to Inbox</span>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-400">G + I</kbd>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span>Go to Starred</span>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-400">G + S</kbd>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full text-xs transition-colors cursor-pointer focus:outline-none"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
