import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Send, MessageSquare, Copy, Share2, ExternalLink } from 'lucide-react';
import AppBar from '../components/AppBar';
import { motion } from 'motion/react';

export default function MessageSender() {
  const { provider } = useParams<{ provider: 'telegram' | 'whatsapp' }>();
  const [target, setTarget] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const isTelegram = provider === 'telegram';
  const themeColor = isTelegram ? 'sky' : 'emerald';

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setStatus('Message copied!');
    setTimeout(() => setStatus(null), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Message from Virus`,
        text: message,
      });
    } else {
      handleCopy();
    }
  };

  const handleOpen = () => {
    if (!target || !message) return;
    
    let url = '';
    if (isTelegram) {
      const cleanUsername = target.replace('@', '');
      url = `https://t.me/${cleanUsername}?text=${encodeURIComponent(message)}`;
    } else {
      const cleanPhone = target.replace(/\D/g, '');
      url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    }
    window.open(url, '_blank');
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      <AppBar title={`${isTelegram ? 'Telegram' : 'WhatsApp'} Sender`} showBack />
      
      <div className="p-6 space-y-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
          <div className={`w-16 h-16 bg-${themeColor}-100 dark:bg-${themeColor}-900/30 text-${themeColor}-600 dark:text-${themeColor}-400 rounded-2xl flex items-center justify-center mb-6`}>
            {isTelegram ? <Send size={32} /> : <MessageSquare size={32} />}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                {isTelegram ? 'Username' : 'Phone Number'}
              </label>
              <input 
                type="text"
                placeholder={isTelegram ? '@username' : 'e.g. +1234567890'}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                Message Content
              </label>
              <textarea 
                rows={4}
                placeholder="Type your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white resize-none"
              />
            </div>
          </div>

          <button 
            onClick={handleOpen}
            disabled={!target || !message}
            className={`w-full mt-6 py-4 bg-${themeColor}-600 hover:bg-${themeColor}-700 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-${themeColor}-600/20`}
          >
            <ExternalLink size={20} />
            Open {isTelegram ? 'Telegram' : 'WhatsApp'}
          </button>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={handleCopy}
            className="flex-1 py-4 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-xl font-semibold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-sm"
          >
            <Copy size={18} />
            Copy
          </button>
          <button 
            onClick={handleShare}
            className="flex-1 py-4 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-xl font-semibold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-sm"
          >
            <Share2 size={18} />
            Share
          </button>
        </div>

        {status && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-sm font-medium text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 py-2 rounded-lg"
          >
            {status}
          </motion.div>
        )}
      </div>
    </div>
  );
}
