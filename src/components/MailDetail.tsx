import React, { useEffect, useRef, useState } from 'react';
import { ParsedEmail, ACCENT_THEMES } from '../types';
import { 
  ArrowLeft, 
  Trash2, 
  Mail, 
  Star, 
  CornerUpLeft, 
  Forward,
  MoreVertical,
  Printer,
  ChevronDown,
  Sparkles,
  Brain,
  Check,
  Copy,
  RotateCw,
  AlertTriangle,
  MessageSquare,
  ShieldAlert,
  Loader2,
  Smile,
  Meh,
  Frown
} from 'lucide-react';
import { formatFullDate } from '../utils';

interface MailDetailProps {
  email: ParsedEmail;
  onBack: () => void;
  onDelete: (id: string) => void;
  onMarkUnread: (id: string) => void;
  onToggleStar: (email: ParsedEmail) => void;
  onReply: (to: string, subject: string, originalBody: string, presetBody?: string) => void;
  onForward: (subject: string, originalBody: string) => void;
  accentColor?: string;
  personalDetails?: string;
  replyLanguage?: string;
}

export default function MailDetail({
  email,
  onBack,
  onDelete,
  onMarkUnread,
  onToggleStar,
  onReply,
  onForward,
  accentColor = 'blue',
  personalDetails = '',
  replyLanguage = 'both'
}: MailDetailProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [iframeHeight, setIframeHeight] = useState('350px');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // AI Assistant States
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [selectedTone, setSelectedTone] = useState<string>('professional');
  const [copied, setCopied] = useState(false);

  const theme = ACCENT_THEMES[accentColor] || ACCENT_THEMES.blue;

  // Fetch AI Analysis when email changes or tone changes
  useEffect(() => {
    const fetchAiAnalysis = async () => {
      if (!email.id) return;
      setAiLoading(true);
      setAiError(null);
      setAiAnalysis(null);
      try {
        const response = await fetch('/api/ai/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            subject: email.subject,
            sender: `${email.fromName} <${email.fromEmail}>`,
            body: email.bodyText || email.snippet,
            personalDetails,
            replyLanguage
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to fetch AI analysis');
        }

        const data = await response.json();
        setAiAnalysis(data);
      } catch (err: any) {
        console.error('Error fetching AI analysis:', err);
        setAiError(err.message || 'Error occurred during AI analysis');
      } finally {
        setAiLoading(false);
      }
    };

    fetchAiAnalysis();
  }, [email.id, selectedTone]);

  // Auto-resize the iframe container once content loads
  const handleIframeLoad = () => {
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow) {
      try {
        const bodyHeight = iframe.contentWindow.document.documentElement.scrollHeight;
        setIframeHeight(`${Math.max(bodyHeight, 350)}px`);
      } catch (e) {
        setIframeHeight('500px');
      }
    }
  };

  useEffect(() => {
    // Reset height on email change
    setIframeHeight('350px');
    setCopied(false);
  }, [email.id]);

  // Handle click-to-copy
  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Clean HTML wrapper to handle links securely and inject default styles
  const getIframeSrcDoc = () => {
    const defaultStyles = `
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          font-size: 14px;
          line-height: 1.6;
          color: #334155;
          margin: 16px;
          padding: 0;
          word-wrap: break-word;
        }
        img {
          max-width: 100%;
          height: auto;
        }
        a {
          color: ${theme.accentHex};
          text-decoration: none;
        }
        a:hover {
          text-decoration: underline;
        }
      </style>
    `;

    if (email.bodyHtml) {
      return `
        <!DOCTYPE html>
        <html>
          <head>
            ${defaultStyles}
            <base target="_blank">
          </head>
          <body>
            ${email.bodyHtml}
          </body>
        </html>
      `;
    }

    const textHtml = email.bodyText
      ? email.bodyText.replace(/\n/g, '<br/>')
      : '<span style="color: #94a3b8;">Empty message</span>';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          ${defaultStyles}
        </head>
        <body>
          ${textHtml}
        </body>
      </html>
    `;
  };

  // Color mapper for Urgency
  const getUrgencyBadgeColor = (urgency: string) => {
    const cleanUrgency = (urgency || '').toLowerCase();
    if (cleanUrgency.includes('high') || cleanUrgency.includes('অধিক') || cleanUrgency.includes('জরুরি')) {
      return 'bg-red-50 text-red-700 border-red-100';
    }
    if (cleanUrgency.includes('medium') || cleanUrgency.includes('মাঝারি')) {
      return 'bg-amber-50 text-amber-700 border-amber-100';
    }
    return 'bg-emerald-50 text-emerald-700 border-emerald-100';
  };

  // Icon mapper for Sentiment
  const getSentimentIcon = (sentiment: string) => {
    const s = (sentiment || '').toLowerCase();
    if (s.includes('positive') || s.includes('ইতিবাচক')) {
      return <Smile className="w-4 h-4 text-emerald-500 shrink-0" />;
    }
    if (s.includes('negative') || s.includes('নেতিবাচক')) {
      return <Frown className="w-4 h-4 text-red-500 shrink-0" />;
    }
    return <Meh className="w-4 h-4 text-slate-400 shrink-0" />;
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden h-[calc(100vh-4rem)] select-text">
      {/* Action Toolbar */}
      <div className="h-12 border-b border-slate-150 px-4 flex items-center justify-between shrink-0 bg-white">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer focus:outline-none"
            title="Back to list"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="w-px h-5 bg-slate-200 mx-2" />

          <button
            onClick={() => onDelete(email.id)}
            className="p-2 hover:bg-red-50 hover:text-red-600 rounded-lg text-slate-600 cursor-pointer focus:outline-none"
            title="Delete email"
          >
            <Trash2 className="w-5 h-5" />
          </button>

          <button
            onClick={() => onMarkUnread(email.id)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer focus:outline-none"
            title="Mark as unread"
          >
            <Mail className="w-5 h-5" />
          </button>

          <button
            onClick={() => onToggleStar(email)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer focus:outline-none"
            title={email.isStarred ? 'Unstar' : 'Star'}
          >
            <Star className={`w-5 h-5 ${email.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'}`} />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hidden sm:block focus:outline-none" title="Print">
            <Printer className="w-4 h-4" />
          </button>
          <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 focus:outline-none" title="More">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Mail Details Area split into Two Columns */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* Left Column: Email Subject, Metadata & Iframe Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 flex flex-col gap-5 border-r border-slate-100">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-xl font-normal text-slate-800 tracking-tight leading-relaxed">
                {email.subject}
              </h1>
              
              {/* Tag Badges */}
              <div className="flex flex-wrap gap-1 shrink-0 mt-1">
                {email.labelIds.map(label => {
                  if (['UNREAD', 'STARRED', 'INBOX', 'CATEGORY_PERSONAL'].includes(label)) return null;
                  return (
                    <span key={label} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold uppercase font-sans tracking-wider">
                      {label.toLowerCase()}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sender details row */}
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-full ${theme.bg} text-white font-semibold flex items-center justify-center shrink-0 shadow-sm border border-slate-100`}>
              <span className="text-base uppercase">{email.fromName.charAt(0)}</span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-semibold text-sm text-slate-800 truncate">
                    {email.fromName}
                  </span>
                  <span className="text-xs text-slate-400 font-mono hidden sm:block truncate">
                    &lt;{email.fromEmail}&gt;
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-medium shrink-0">
                  {formatFullDate(email.timestamp)}
                </span>
              </div>

              {/* "To me" Details bar */}
              <div className="mt-1 relative">
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-50 px-1.5 py-0.5 rounded transition-all focus:outline-none"
                >
                  <span>to {email.to ? email.to.split('<')[0] : 'me'}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {showDetails && (
                  <div className="absolute left-0 mt-1 bg-white border border-slate-200 rounded-xl p-4 shadow-xl z-30 w-80 text-xs text-slate-600 flex flex-col gap-2.5 animate-in fade-in slide-in-from-top-1 duration-100">
                    <div className="grid grid-cols-4 gap-1">
                      <span className="text-slate-400 font-semibold">from:</span>
                      <span className="col-span-3 truncate text-slate-700">{email.from}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      <span className="text-slate-400 font-semibold">to:</span>
                      <span className="col-span-3 truncate text-slate-700">{email.to}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      <span className="text-slate-400 font-semibold">date:</span>
                      <span className="col-span-3 text-slate-700">{formatFullDate(email.timestamp)}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      <span className="text-slate-400 font-semibold">subject:</span>
                      <span className="col-span-3 font-semibold text-slate-800">{email.subject}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Email Body Iframe */}
          <div className="border border-slate-150 rounded-2xl p-2 bg-white min-h-[350px]">
            <iframe
              ref={iframeRef}
              srcDoc={getIframeSrcDoc()}
              className="w-full border-none m-0 p-0"
              style={{ height: iframeHeight }}
              onLoad={handleIframeLoad}
              sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin"
            />
          </div>

          {/* Footer Quick Action Buttons */}
          <div className="flex items-center gap-3 border-t border-slate-100 pt-6 mt-2 shrink-0">
            <button
              onClick={() => onReply(email.fromEmail, email.subject, email.bodyText)}
              className={`flex items-center gap-2 px-6 py-2.5 border border-slate-200 rounded-full text-sm font-medium text-slate-600 hover:bg-slate-50 hover:${theme.text} transition-all cursor-pointer focus:outline-none shadow-sm`}
            >
              <CornerUpLeft className="w-4 h-4" />
              Reply
            </button>
            <button
              onClick={() => onForward(email.subject, email.bodyText)}
              className={`flex items-center gap-2 px-6 py-2.5 border border-slate-200 rounded-full text-sm font-medium text-slate-600 hover:bg-slate-50 hover:${theme.text} transition-all cursor-pointer focus:outline-none shadow-sm`}
            >
              <Forward className="w-4 h-4" />
              Forward
            </button>
          </div>
        </div>

        {/* Right Column: Nipa AI Mail Co-pilot Sidebar */}
        <div className="w-full lg:w-[420px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-100 bg-slate-50 flex flex-col h-full overflow-hidden">
          {/* Sidebar Header */}
          <div className="p-4 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-slate-200 shrink-0 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-md animate-pulse">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                  Nipa Agent
                </h3>
                <p className="text-[10px] text-indigo-600 font-semibold uppercase tracking-wider">
                  Automated Reply Generation
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar content scrollable view */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            
            {/* Loading State */}
            {aiLoading && (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
                <p className="text-xs font-semibold text-slate-700 tracking-tight">
                  Analyzing Email Content...
                </p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-normal">
                  Evaluating intent and generating automated direct reply in English and Bengali...
                </p>
                
                {/* Skeleton blocks */}
                <div className="w-full mt-8 space-y-3">
                  <div className="h-4 bg-slate-200/60 rounded-full w-2/3 animate-pulse" />
                  <div className="h-3 bg-slate-200/60 rounded-full w-full animate-pulse" />
                  <div className="h-3 bg-slate-200/60 rounded-full w-5/6 animate-pulse" />
                  <div className="h-20 bg-slate-200/60 rounded-xl w-full animate-pulse mt-4" />
                </div>
              </div>
            )}

            {/* Error State */}
            {aiError && (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex flex-col gap-3">
                <div className="flex items-start gap-2.5 text-red-700">
                  <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold">Analysis Failed</h4>
                    <p className="text-[11px] leading-relaxed mt-0.5">{aiError}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTone(prev => prev)} // triggers refresh
                  className="w-full py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus:outline-none"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  Try Again
                </button>
              </div>
            )}

            {/* Analysis Dashboard Result */}
            {aiAnalysis && (
              <div className="space-y-4 animate-in fade-in duration-200">
                
                {/* AI Suggested Response Box - English */}
                {aiAnalysis.englishReply && (
                <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-150 flex items-center justify-between shrink-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                      English Reply
                    </span>
                    
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopyToClipboard(aiAnalysis.englishReply)}
                        className="p-1.5 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-700 transition-colors focus:outline-none"
                        title="Copy to clipboard"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50/50">
                    <pre className="text-xs text-slate-600 font-sans whitespace-pre-wrap leading-relaxed select-text">
                      {aiAnalysis.englishReply}
                    </pre>
                  </div>
                  
                  <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
                    <button
                      onClick={() => onReply(email.fromEmail, email.subject, email.bodyText, aiAnalysis.englishReply)}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm hover:shadow transition-all cursor-pointer focus:outline-none`}
                    >
                      <CornerUpLeft className="w-3.5 h-3.5" />
                      Insert English Reply
                    </button>
                  </div>
                </div>
                )}

                {/* AI Suggested Response Box - Bengali */}
                {aiAnalysis.bengaliReply && (
                <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-150 flex items-center justify-between shrink-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                      বাংলা উত্তর (Bengali Reply)
                    </span>
                    
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopyToClipboard(aiAnalysis.bengaliReply)}
                        className="p-1.5 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-700 transition-colors focus:outline-none"
                        title="Copy to clipboard"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50/50">
                    <pre className="text-xs text-slate-600 font-sans whitespace-pre-wrap leading-relaxed select-text">
                      {aiAnalysis.bengaliReply}
                    </pre>
                  </div>
                  
                  <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
                    <button
                      onClick={() => onReply(email.fromEmail, email.subject, email.bodyText, aiAnalysis.bengaliReply)}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm hover:shadow transition-all cursor-pointer focus:outline-none`}
                    >
                      <CornerUpLeft className="w-3.5 h-3.5" />
                      Insert Bengali Reply
                    </button>
                  </div>
                </div>
                )}

              </div>
            )}

            {/* Hint message if no email is selected */}
            {!aiAnalysis && !aiLoading && !aiError && (
              <div className="text-center py-10 text-slate-400">
                <Sparkles className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-xs">No email loaded for AI Co-pilot.</p>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

// Minimal missing BadgeInfo component stub
function BadgeInfo({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor" 
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
