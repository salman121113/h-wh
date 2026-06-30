import React, { useState } from 'react';
import { X, Sliders, Check, Layout, PenTool, Palette, Bot, User } from 'lucide-react';
import { ACCENT_THEMES } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  density: 'comfortable' | 'cozy' | 'compact';
  setDensity: (val: 'comfortable' | 'cozy' | 'compact') => void;
  signature: string;
  setSignature: (val: string) => void;
  accentColor: string;
  setAccentColor: (val: string) => void;
  personalDetails: string;
  setPersonalDetails: (val: string) => void;
  aiEnabled: boolean;
  setAiEnabled: (val: boolean) => void;
  replyLanguage: 'both' | 'english' | 'bengali' | 'auto';
  setReplyLanguage: (val: 'both' | 'english' | 'bengali' | 'auto') => void;
}

const ACCENT_COLORS = [
  { id: 'blue', name: 'Royal Blue', bg: 'bg-blue-600', hover: 'hover:bg-blue-700' },
  { id: 'indigo', name: 'Indigo Aura', bg: 'bg-indigo-600', hover: 'hover:bg-indigo-700' },
  { id: 'violet', name: 'Grape Violet', bg: 'bg-violet-600', hover: 'hover:bg-violet-700' },
  { id: 'emerald', name: 'Teal Emerald', bg: 'bg-emerald-600', hover: 'hover:bg-emerald-700' },
  { id: 'amber', name: 'Classic Amber', bg: 'bg-amber-600', hover: 'hover:bg-amber-700' },
];

export default function SettingsModal({
  isOpen,
  onClose,
  density,
  setDensity,
  signature,
  setSignature,
  accentColor,
  setAccentColor,
  personalDetails,
  setPersonalDetails,
  aiEnabled,
  setAiEnabled,
  replyLanguage,
  setReplyLanguage,
}: SettingsModalProps) {
  const [localSignature, setLocalSignature] = useState(signature);
  const [localPersonalDetails, setLocalPersonalDetails] = useState(personalDetails);
  const [localAiEnabled, setLocalAiEnabled] = useState(aiEnabled);
  const [localReplyLanguage, setLocalReplyLanguage] = useState(replyLanguage);

  if (!isOpen) return null;

  const handleSave = () => {
    setSignature(localSignature);
    setPersonalDetails(localPersonalDetails);
    setAiEnabled(localAiEnabled);
    setReplyLanguage(localReplyLanguage);
    onClose();
  };

  const theme = ACCENT_THEMES[accentColor] || ACCENT_THEMES.blue;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card Container */}
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md shadow-2xl z-10 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Sliders className={`w-5 h-5 ${theme.text}`} />
            <h2 className="font-bold text-slate-800 text-base">NIPA MAIL Settings</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          
          {/* Display Density Settings */}
          <div className="flex flex-col gap-2.5">
            <label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <Layout className="w-3.5 h-3.5" />
              Display Density
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['comfortable', 'cozy', 'compact'] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => setDensity(opt)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold capitalize transition-all focus:outline-none cursor-pointer ${
                    density === opt
                      ? `${theme.border} ${theme.bgLight} ${theme.textDark}`
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              {density === 'comfortable' && 'Comfortable: Wider spacing and generous paddings.'}
              {density === 'cozy' && 'Cozy: Standard comfortable reading height.'}
              {density === 'compact' && 'Compact: Maximizes row numbers on the viewport.'}
            </p>
          </div>

          {/* Color Accent Settings */}
          <div className="flex flex-col gap-2.5">
            <label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" />
              Theme Accent Color
            </label>
            <div className="flex flex-wrap gap-2">
              {ACCENT_COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setAccentColor(c.id)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white focus:outline-none transition-transform cursor-pointer ${c.bg} ${c.hover} ${
                    accentColor === c.id ? 'scale-110 ring-2 ring-slate-400 ring-offset-2' : ''
                  }`}
                  title={c.name}
                >
                  {accentColor === c.id && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>

          {/* Composing Custom Email Signature */}
          <div className="flex flex-col gap-2.5">
            <label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <PenTool className="w-3.5 h-3.5" />
              Custom Email Signature
            </label>
            <textarea
              value={localSignature}
              onChange={(e) => setLocalSignature(e.target.value)}
              placeholder="e.g. Best regards, Nipa Agent"
              rows={3}
              className={`w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 ${theme.focusRing} transition-all resize-none`}
            />
            <p className="text-[11px] text-slate-400">
              This signature will automatically be added at the bottom of all outbound messages.
            </p>
          </div>

          {/* AI Auto-Reply Settings */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5" />
                AI Auto-Reply Automation
              </label>
              <button
                onClick={() => setLocalAiEnabled(!localAiEnabled)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${localAiEnabled ? theme.bg : 'bg-slate-300'}`}
              >
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${localAiEnabled ? 'translate-x-4.5' : 'translate-x-1'}`} />
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              When enabled, Nipa Agent will automatically draft and send replies to unread emails.
            </p>
          </div>

          {/* AI Reply Language */}
          <div className="flex flex-col gap-2.5">
            <label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5" />
              AI Reply Language
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setLocalReplyLanguage('both')}
                className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-all border ${localReplyLanguage === 'both' ? `${theme.border} ${theme.bg} text-white` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                Default (Both)
              </button>
              <button
                onClick={() => setLocalReplyLanguage('auto')}
                className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-all border ${localReplyLanguage === 'auto' ? `${theme.border} ${theme.bg} text-white` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                Auto Detect
              </button>
              <button
                onClick={() => setLocalReplyLanguage('english')}
                className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-all border ${localReplyLanguage === 'english' ? `${theme.border} ${theme.bg} text-white` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                English Only
              </button>
              <button
                onClick={() => setLocalReplyLanguage('bengali')}
                className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-all border ${localReplyLanguage === 'bengali' ? `${theme.border} ${theme.bg} text-white` : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                Bengali Only
              </button>
            </div>
          </div>

          {/* Personal Details */}
          <div className="flex flex-col gap-2.5">
            <label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              Personal Details (AI Context)
            </label>
            <textarea
              value={localPersonalDetails}
              onChange={(e) => setLocalPersonalDetails(e.target.value)}
              placeholder="e.g. Name: Imran Mahmud, Role: Student..."
              rows={3}
              className={`w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 ${theme.focusRing} transition-all resize-none`}
            />
            <p className="text-[11px] text-slate-400">
              Provide your details so the AI can answer emails on your behalf accurately.
            </p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-full border border-slate-200 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer focus:outline-none"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className={`px-5 py-2 text-xs font-bold rounded-full ${theme.bg} ${theme.hoverBg} text-white shadow-sm transition-all cursor-pointer focus:outline-none`}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
