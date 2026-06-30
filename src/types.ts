export interface EmailHeader {
  name: string;
  value: string;
}

export interface EmailPart {
  partId?: string;
  mimeType: string;
  filename?: string;
  headers?: EmailHeader[];
  body?: {
    size: number;
    data?: string;
  };
  parts?: EmailPart[];
}

export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds?: string[];
  snippet?: string;
  historyId?: string;
  internalDate?: string;
  payload?: {
    partId?: string;
    mimeType: string;
    filename?: string;
    headers: EmailHeader[];
    body?: {
      size: number;
      data?: string;
    };
    parts?: EmailPart[];
  };
  sizeEstimate?: number;
  raw?: string;
}

export interface ParsedEmail {
  id: string;
  threadId: string;
  from: string;
  fromName: string;
  fromEmail: string;
  to: string;
  subject: string;
  date: string;
  timestamp: number;
  snippet: string;
  bodyHtml: string;
  bodyText: string;
  isUnread: boolean;
  isStarred: boolean;
  labelIds: string[];
}

export interface GmailDraft {
  id: string;
  message: {
    id: string;
    threadId: string;
  };
}

export interface GmailProfile {
  emailAddress: string;
  messagesTotal: number;
  threadsTotal: number;
  historyId: string;
}

export type MailFolder = 'INBOX' | 'STARRED' | 'SENT' | 'DRAFT' | 'TRASH' | 'SPAM' | 'IMPORTANT';

export interface ThemeAccent {
  bg: string;
  text: string;
  border: string;
  borderHover: string;
  hoverBg: string;
  hoverText: string;
  focusRing: string;
  bgLight: string;
  textDark: string;
  bgLightHover: string;
  borderLight: string;
  accentHex: string;
}

export const ACCENT_THEMES: Record<string, ThemeAccent> = {
  blue: {
    bg: 'bg-blue-600',
    text: 'text-blue-600',
    border: 'border-blue-600',
    borderHover: 'hover:border-blue-700',
    hoverBg: 'hover:bg-blue-700',
    hoverText: 'hover:text-blue-700',
    focusRing: 'focus:ring-blue-500',
    bgLight: 'bg-blue-50/70',
    textDark: 'text-blue-800',
    bgLightHover: 'hover:bg-blue-100/80',
    borderLight: 'border-blue-100',
    accentHex: '#2563eb'
  },
  indigo: {
    bg: 'bg-indigo-600',
    text: 'text-indigo-600',
    border: 'border-indigo-600',
    borderHover: 'hover:border-indigo-700',
    hoverBg: 'hover:bg-indigo-700',
    hoverText: 'hover:text-indigo-700',
    focusRing: 'focus:ring-indigo-500',
    bgLight: 'bg-indigo-50/70',
    textDark: 'text-indigo-800',
    bgLightHover: 'hover:bg-indigo-100/80',
    borderLight: 'border-indigo-100',
    accentHex: '#4f46e5'
  },
  violet: {
    bg: 'bg-violet-600',
    text: 'text-violet-600',
    border: 'border-violet-600',
    borderHover: 'hover:border-violet-700',
    hoverBg: 'hover:bg-violet-700',
    hoverText: 'hover:text-violet-700',
    focusRing: 'focus:ring-violet-500',
    bgLight: 'bg-violet-50/70',
    textDark: 'text-violet-800',
    bgLightHover: 'hover:bg-violet-100/80',
    borderLight: 'border-violet-100',
    accentHex: '#7c3aed'
  },
  emerald: {
    bg: 'bg-emerald-600',
    text: 'text-emerald-600',
    border: 'border-emerald-600',
    borderHover: 'hover:border-emerald-700',
    hoverBg: 'hover:bg-emerald-700',
    hoverText: 'hover:text-emerald-700',
    focusRing: 'focus:ring-emerald-500',
    bgLight: 'bg-emerald-50/70',
    textDark: 'text-emerald-800',
    bgLightHover: 'hover:bg-emerald-100/80',
    borderLight: 'border-emerald-100',
    accentHex: '#059669'
  },
  amber: {
    bg: 'bg-amber-600',
    text: 'text-amber-600',
    border: 'border-amber-600',
    borderHover: 'hover:border-amber-700',
    hoverBg: 'hover:bg-amber-700',
    hoverText: 'hover:text-amber-700',
    focusRing: 'focus:ring-amber-500',
    bgLight: 'bg-amber-50/70',
    textDark: 'text-amber-800',
    bgLightHover: 'hover:bg-amber-100/80',
    borderLight: 'border-amber-100',
    accentHex: '#d97706'
  }
};

