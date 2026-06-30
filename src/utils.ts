import { GmailMessage, ParsedEmail, EmailHeader } from './types';

export function getHeaderValue(headers: EmailHeader[] | undefined, name: string): string {
  if (!headers) return '';
  const header = headers.find(h => h.name.toLowerCase() === name.toLowerCase());
  return header ? header.value : '';
}

export function parseEmailSender(senderStr: string): { name: string; email: string } {
  if (!senderStr) return { name: 'Unknown Sender', email: '' };
  
  // Format: "John Doe <john@example.com>" or "john@example.com"
  const match = senderStr.match(/^(?:"?([^"]*)"?\s)?(?:<(.+)>)$/);
  if (match) {
    return {
      name: match[1] ? match[1].trim() : match[2],
      email: match[2]
    };
  }
  
  // Simple check for plain email
  if (senderStr.includes('@')) {
    return {
      name: senderStr.split('@')[0],
      email: senderStr
    };
  }
  
  return {
    name: senderStr,
    email: senderStr
  };
}

export function decodeBase64(data: string | undefined): string {
  if (!data) return '';
  // Convert from URL-safe base64
  let base64 = data.replace(/-/g, '+').replace(/_/g, '/');
  // Add padding if missing
  while (base64.length % 4) {
    base64 += '=';
  }
  try {
    const binStr = atob(base64);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
  } catch (e) {
    console.error('Base64 decoding failed:', e);
    return '';
  }
}

export function getEmailBody(part: any, mimeType: 'text/html' | 'text/plain'): string {
  if (!part) return '';
  
  if (part.mimeType === mimeType && part.body?.data) {
    return decodeBase64(part.body.data);
  }
  
  let result = '';
  if (part.parts) {
    for (const subPart of part.parts) {
      const content = getEmailBody(subPart, mimeType);
      if (content) {
        result += content;
      }
    }
  }
  
  return result;
}

export function parseGmailMessage(msg: GmailMessage): ParsedEmail {
  const headers = msg.payload?.headers || [];
  const fromStr = getHeaderValue(headers, 'from');
  const { name: fromName, email: fromEmail } = parseEmailSender(fromStr);
  const to = getHeaderValue(headers, 'to');
  const subject = getHeaderValue(headers, 'subject') || '(No Subject)';
  const dateStr = getHeaderValue(headers, 'date');
  
  let bodyHtml = '';
  let bodyText = '';
  
  if (msg.payload) {
    bodyHtml = getEmailBody(msg.payload, 'text/html');
    bodyText = getEmailBody(msg.payload, 'text/plain');
    
    // Fallback if payload itself contains the body
    if (!bodyHtml && msg.payload.mimeType === 'text/html' && msg.payload.body?.data) {
      bodyHtml = decodeBase64(msg.payload.body.data);
    }
    if (!bodyText && msg.payload.mimeType === 'text/plain' && msg.payload.body?.data) {
      bodyText = decodeBase64(msg.payload.body.data);
    }
  }
  
  const labelIds = msg.labelIds || [];
  const isUnread = labelIds.includes('UNREAD');
  const isStarred = labelIds.includes('STARRED');
  
  // Format Date for readability
  let formattedDate = dateStr;
  let timestamp = Date.now();
  if (dateStr) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      timestamp = d.getTime();
      formattedDate = formatEmailDate(d);
    }
  }
  
  return {
    id: msg.id,
    threadId: msg.threadId,
    from: fromStr,
    fromName,
    fromEmail,
    to,
    subject,
    date: formattedDate,
    timestamp,
    snippet: msg.snippet || '',
    bodyHtml: bodyHtml || bodyText || '', // Use text body as fallback if html is empty
    bodyText: bodyText || msg.snippet || '',
    isUnread,
    isStarred,
    labelIds
  };
}

function formatEmailDate(date: Date): string {
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  
  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  const isThisYear = date.getFullYear() === now.getFullYear();
  if (isThisYear) {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
  
  return date.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatFullDate(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleString([], {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Convert normal message body to base64url for sending
export function createRawEmail(to: string, subject: string, body: string, isDraft: boolean = false): string {
  // Simple plain-text raw email with proper mime headers
  // For unicode characters to render correctly, encode with UTF-8 before Base64 encoding.
  const utf8Encoder = new TextEncoder();
  const emailLines = [
    `To: ${to}`,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    '',
    body
  ];
  const emailStr = emailLines.join('\r\n');
  const encodedBytes = utf8Encoder.encode(emailStr);
  
  // Convert bytes to base64url
  let base64 = '';
  const len = encodedBytes.byteLength;
  for (let i = 0; i < len; i++) {
    base64 += String.fromCharCode(encodedBytes[i]);
  }
  return btoa(base64).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
