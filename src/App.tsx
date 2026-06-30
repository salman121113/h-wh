import React, { useState, useEffect, useCallback } from 'react';
import { User } from 'firebase/auth';
import { MailFolder, ParsedEmail, ACCENT_THEMES } from './types';
import { initAuth, googleSignIn, logout, getAccessToken } from './firebase';
import { parseGmailMessage, createRawEmail } from './utils';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MailList from './components/MailList';
import MailDetail from './components/MailDetail';
import ComposeModal from './components/ComposeModal';
import RightPanel from './components/RightPanel';
import SettingsModal from './components/SettingsModal';
import HelpCenterModal from './components/HelpCenterModal';
import { AlertCircle, LogIn, Loader2, RefreshCw, Calendar, Lightbulb, Check, MapPin, Plus } from 'lucide-react';
import { startAutoReplyService } from './autoReply';

export default function App() {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  // Email state
  const [emails, setEmails] = useState<ParsedEmail[]>([]);
  const [currentFolder, setCurrentFolder] = useState<MailFolder | null>('INBOX');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmailIds, setSelectedEmailIds] = useState<Set<string>>(new Set());
  const [activeEmail, setActiveEmail] = useState<ParsedEmail | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Right tools integration
  const [activeRightTab, setActiveRightTab] = useState<'calendar' | 'notes' | 'tasks' | 'contacts' | null>(null);

  // Settings state with localStorage loading fallback
  const [density, setDensity] = useState<'comfortable' | 'cozy' | 'compact'>(() => {
    return (localStorage.getItem('nipa_density') as any) || 'comfortable';
  });
  const [signature, setSignature] = useState<string>(() => {
    return localStorage.getItem('nipa_signature') || '';
  });
  const [accentColor, setAccentColor] = useState<string>(() => {
    return localStorage.getItem('nipa_accent') || 'blue';
  });
  const [personalDetails, setPersonalDetails] = useState<string>(() => {
    return localStorage.getItem('nipa_personal_details') || '';
  });
  const [aiEnabled, setAiEnabled] = useState<boolean>(() => {
    const stored = localStorage.getItem('nipa_ai_enabled');
    return stored ? JSON.parse(stored) : true; // Default to true if not set
  });
  const [replyLanguage, setReplyLanguage] = useState<'both' | 'english' | 'bengali' | 'auto'>(() => {
    return (localStorage.getItem('nipa_reply_language') as 'both' | 'english' | 'bengali' | 'auto') || 'both';
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'primary' | 'promotions' | 'social'>('primary');
  const [totalCount, setTotalCount] = useState<number | null>(null);

  // Sidebar counters
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  // Persist settings
  useEffect(() => {
    localStorage.setItem('nipa_density', density);
  }, [density]);

  useEffect(() => {
    localStorage.setItem('nipa_signature', signature);
  }, [signature]);

  useEffect(() => {
    localStorage.setItem('nipa_accent', accentColor);
  }, [accentColor]);

  useEffect(() => {
    localStorage.setItem('nipa_personal_details', personalDetails);
  }, [personalDetails]);

  useEffect(() => {
    localStorage.setItem('nipa_ai_enabled', JSON.stringify(aiEnabled));
  }, [aiEnabled]);

  useEffect(() => {
    localStorage.setItem('nipa_reply_language', replyLanguage);
  }, [replyLanguage]);

  // Compose State
  const [composeConfig, setComposeConfig] = useState<{
    isOpen: boolean;
    initialTo?: string;
    initialSubject?: string;
    initialBody?: string;
    initialDraftId?: string;
  }>({ isOpen: false });

  // Pagination state
  const [emailsPerPage] = useState(15);
  const [currentPageToken, setCurrentPageToken] = useState<string | null>(null);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [pageHistory, setPageHistory] = useState<(string | null)[]>([null]);
  const [pageIndex, setPageIndex] = useState(0);

  // Initialize Auth state
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setAuthChecking(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setAuthChecking(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Background Auto Reply Service
  useEffect(() => {
    if (accessToken && aiEnabled) {
      const stopService = startAutoReplyService(accessToken, personalDetails, replyLanguage);
      return () => stopService();
    }
  }, [accessToken, aiEnabled, personalDetails, replyLanguage]);

  // Fetch Folder Badge Counts
  const fetchSidebarCounts = useCallback(async (token: string) => {
    try {
      const fetchLabelCount = async (labelId: string) => {
        const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/labels/${labelId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return 0;
        const data = await res.json();
        // Inbox uses unreadMessages, drafts uses totalMessages
        if (labelId === 'INBOX') return data.unreadMessages || 0;
        if (labelId === 'DRAFT') return data.messagesTotal || 0;
        return 0;
      };

      const [inboxUnread, draftTotal] = await Promise.all([
        fetchLabelCount('INBOX'),
        fetchLabelCount('DRAFT')
      ]);

      setUnreadCounts({
        INBOX: inboxUnread,
        DRAFT: draftTotal
      });
    } catch (err) {
      console.error('Failed to load counts:', err);
    }
  }, []);

  // Primary Fetch function for emails/drafts
  const fetchEmails = useCallback(async (token: string, folder: MailFolder | null, search: string, pageToken: string | null, labelFilter: string | null, currentTab: 'primary' | 'promotions' | 'social') => {
    setIsLoadingEmails(true);
    setError(null);
    try {
      // Build search query based on folder and search input
      let queryParts: string[] = [];
      if (labelFilter) {
        queryParts.push(`(label:${labelFilter} OR "${labelFilter}")`);
      } else if (folder === 'INBOX') {
        if (currentTab === 'primary') {
          queryParts.push('label:INBOX category:primary');
        } else if (currentTab === 'promotions') {
          queryParts.push('label:INBOX category:promotions');
        } else if (currentTab === 'social') {
          queryParts.push('label:INBOX category:social');
        }
      } else if (folder === 'STARRED') {
        queryParts.push('label:STARRED');
      } else if (folder === 'SENT') {
        queryParts.push('label:SENT');
      } else if (folder === 'IMPORTANT') {
        queryParts.push('label:IMPORTANT');
      } else if (folder === 'SPAM') {
        queryParts.push('label:SPAM');
      } else if (folder === 'TRASH') {
        queryParts.push('label:TRASH');
      }

      if (search.trim()) {
        queryParts.push(search.trim());
      }
      const q = queryParts.join(' ');

      // Fetch label count for accurate pagination total
      let labelToFetchCount = '';
      if (labelFilter) {
        labelToFetchCount = labelFilter;
      } else if (folder === 'INBOX') {
        if (currentTab === 'primary') labelToFetchCount = 'CATEGORY_PERSONAL';
        else if (currentTab === 'promotions') labelToFetchCount = 'CATEGORY_PROMOTIONS';
        else if (currentTab === 'social') labelToFetchCount = 'CATEGORY_SOCIAL';
      } else if (folder === 'SENT') {
        labelToFetchCount = 'SENT';
      } else if (folder === 'DRAFT') {
        labelToFetchCount = 'DRAFT';
      } else if (folder === 'IMPORTANT') {
        labelToFetchCount = 'IMPORTANT';
      } else if (folder === 'SPAM') {
        labelToFetchCount = 'SPAM';
      } else if (folder === 'TRASH') {
        labelToFetchCount = 'TRASH';
      }

      if (labelToFetchCount) {
        try {
          const countRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/labels/${labelToFetchCount}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (countRes.ok) {
            const countData = await countRes.json();
            setTotalCount(countData.messagesTotal || null);
          } else {
            setTotalCount(null);
          }
        } catch (cErr) {
          console.warn('Failed to fetch label info for total count:', cErr);
          setTotalCount(null);
        }
      } else {
        setTotalCount(null);
      }

      // Check if fetching drafts folder specifically
      if (folder === 'DRAFT') {
        const draftUrl = `https://gmail.googleapis.com/gmail/v1/users/me/drafts?maxResults=${emailsPerPage}${pageToken ? `&pageToken=${pageToken}` : ''}${search.trim() ? `&q=${encodeURIComponent(search)}` : ''}`;
        const response = await fetch(draftUrl, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) {
          throw new Error('Failed to retrieve drafts list');
        }

        const data = await response.json();
        setNextPageToken(data.nextPageToken || null);

        if (data.drafts && data.drafts.length > 0) {
          // Fetch draft details in parallel
          const detailedDrafts = await Promise.all(
              data.drafts.map(async (d: any) => {
                const dRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/drafts/${d.id}`, {
                  headers: { Authorization: `Bearer ${token}` }
                });
                if (!dRes.ok) return null;
                const dData = await dRes.json();
                // Parse message of draft
                if (dData.message) {
                  const parsed = parseGmailMessage(dData.message);
                  // Tag draft details
                  parsed.id = dData.id; // use draft ID for draft actions
                  return parsed;
                }
                return null;
              })
          );
          setEmails(detailedDrafts.filter(Boolean) as ParsedEmail[]);
        } else {
          setEmails([]);
        }
      } else {
        // Fetch normal folder messages
        const includeSpamTrash = folder === 'TRASH' || folder === 'SPAM';
        const msgUrl = `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${emailsPerPage}${pageToken ? `&pageToken=${pageToken}` : ''}${includeSpamTrash ? '&includeSpamTrash=true' : ''}&q=${encodeURIComponent(q)}`;

        const response = await fetch(msgUrl, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) {
          throw new Error('Failed to retrieve email list');
        }

        const data = await response.json();
        setNextPageToken(data.nextPageToken || null);

        if (data.messages && data.messages.length > 0) {
          // Fetch message details in parallel
          const detailedMessages = await Promise.all(
              data.messages.map(async (m: any) => {
                const mRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}`, {
                  headers: { Authorization: `Bearer ${token}` }
                });
                if (!mRes.ok) return null;
                const mData = await mRes.json();
                return parseGmailMessage(mData);
              })
          );
          setEmails(detailedMessages.filter(Boolean) as ParsedEmail[]);
        } else {
          setEmails([]);
        }
      }

      // Sync folder sidebar badge counters
      fetchSidebarCounts(token);
    } catch (err: any) {
      console.error('Fetch emails error:', err);
      setError(err.message || 'Failed to fetch messages. Please authorize or refresh.');
    } finally {
      setIsLoadingEmails(false);
    }
  }, [emailsPerPage, fetchSidebarCounts]);

  // Load emails when auth, folder, search, category tab, or pagination changes
  useEffect(() => {
    if (accessToken) {
      fetchEmails(accessToken, currentFolder, searchTerm, currentPageToken, selectedLabel, activeTab);
    }
  }, [accessToken, currentFolder, searchTerm, currentPageToken, fetchEmails, selectedLabel, activeTab]);

  // Trigger Sign In
  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err: any) {
      console.error('Sign in failed:', err);
      setError('Google Sign-In failed. Please check your account and scopes, and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Sign out
  const handleLogout = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setEmails([]);
    setActiveEmail(null);
  };

  // Manual Reload / Refresh
  const handleRefresh = () => {
    if (accessToken) {
      fetchEmails(accessToken, currentFolder, searchTerm, currentPageToken, selectedLabel, activeTab);
    }
  };

  // Folder switching
  const handleFolderSelect = (folder: MailFolder) => {
    setCurrentFolder(folder);
    setSelectedLabel(null);
    setActiveEmail(null);
    setSelectedEmailIds(new Set());
    // Reset pagination to first page
    setCurrentPageToken(null);
    setPageHistory([null]);
    setPageIndex(0);
  };

  const handleTabChange = (tab: 'primary' | 'promotions' | 'social') => {
    setActiveTab(tab);
    setCurrentPageToken(null);
    setPageHistory([null]);
    setPageIndex(0);
    setSelectedEmailIds(new Set());
    setActiveEmail(null);
  };

  // Label switching
  const handleLabelSelect = (label: string | null) => {
    setSelectedLabel(label);
    if (label) {
      setCurrentFolder(null);
    } else {
      setCurrentFolder('INBOX');
    }
    setActiveEmail(null);
    setSelectedEmailIds(new Set());
    // Reset pagination to first page
    setCurrentPageToken(null);
    setPageHistory([null]);
    setPageIndex(0);
  };

  // Search input change
  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setActiveEmail(null);
    setSelectedEmailIds(new Set());
    // Reset pagination
    setCurrentPageToken(null);
    setPageHistory([null]);
    setPageIndex(0);
  };

  // Toggle single row selection
  const handleToggleSelect = (id: string) => {
    setSelectedEmailIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Toggle select all on current view
  const handleToggleSelectAll = () => {
    setSelectedEmailIds(prev => {
      const allSelected = emails.length > 0 && emails.every(e => prev.has(e.id));
      if (allSelected) {
        return new Set();
      } else {
        return new Set(emails.map(e => e.id));
      }
    });
  };

  // Toggle starring / unstarring
  const handleToggleStar = async (email: ParsedEmail, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!accessToken) return;

    const originalStarred = email.isStarred;
    // Optimistic UI state update
    setEmails(prev => prev.map(m => m.id === email.id ? { ...m, isStarred: !originalStarred } : m));
    if (activeEmail && activeEmail.id === email.id) {
      setActiveEmail(prev => prev ? { ...prev, isStarred: !originalStarred } : null);
    }

    try {
      const action = originalStarred ? 'removeLabelIds' : 'addLabelIds';
      
      let url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${email.id}/modify`;
      // Draft folders need to modify their nested message ID
      if (currentFolder === 'DRAFT') {
        // Star the actual message
        url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${email.threadId}/modify`;
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          [action]: ['STARRED']
        })
      });

      if (!res.ok) {
        throw new Error();
      }
      // Reload sidebar counts to be accurate
      fetchSidebarCounts(accessToken);
    } catch (err) {
      console.error('Failed to toggle star:', err);
      // Revert optimistic state
      setEmails(prev => prev.map(m => m.id === email.id ? { ...m, isStarred: originalStarred } : m));
      if (activeEmail && activeEmail.id === email.id) {
        setActiveEmail(prev => prev ? { ...prev, isStarred: originalStarred } : null);
      }
    }
  };

  // Delete emails (Moves to Trash or permanently deletes)
  const handleDeleteEmails = async (ids: string[], e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!accessToken) return;

    const isPermanent = currentFolder === 'TRASH' || currentFolder === 'DRAFT';
    const confirmMsg = isPermanent 
      ? `Are you sure you want to permanently delete these ${ids.length} item(s)? This action cannot be undone.`
      : `Move these ${ids.length} item(s) to Trash?`;
      
    if (!window.confirm(confirmMsg)) {
      return;
    }

    // Optimistic UI state update
    setEmails(prev => prev.filter(m => !ids.includes(m.id)));
    setSelectedEmailIds(new Set());
    if (activeEmail && ids.includes(activeEmail.id)) {
      setActiveEmail(null);
    }

    try {
      if (currentFolder === 'DRAFT') {
        // Discard draft permanent deletes
        await Promise.all(
          ids.map(async (id) => {
            await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/drafts/${id}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${accessToken}` }
            });
          })
        );
      } else if (currentFolder === 'TRASH') {
        // Permanent delete normal message
        await Promise.all(
          ids.map(async (id) => {
            await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${accessToken}` }
            });
          })
        );
      } else {
        // Move to Trash (Trashing message)
        await Promise.all(
          ids.map(async (id) => {
            await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}/trash`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${accessToken}` }
            });
          })
        );
      }
      fetchSidebarCounts(accessToken);
    } catch (err) {
      console.error('Failed to delete:', err);
      alert('An error occurred while deleting emails. Reloading...');
      fetchEmails(accessToken, currentFolder, searchTerm, currentPageToken, selectedLabel);
    }
  };

  // Mark emails as read or unread
  const handleMarkReadStatus = async (ids: string[], isRead: boolean, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!accessToken) return;

    // Optimistic UI state update
    setEmails(prev => prev.map(m => ids.includes(m.id) ? { ...m, isUnread: !isRead } : m));
    if (activeEmail && ids.includes(activeEmail.id)) {
      setActiveEmail(prev => prev ? { ...prev, isUnread: !isRead } : null);
    }

    try {
      const payload = isRead 
        ? { removeLabelIds: ['UNREAD'] }
        : { addLabelIds: ['UNREAD'] };

      const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/batchModify`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ids,
          ...payload
        })
      });

      if (!res.ok) {
        throw new Error();
      }
      fetchSidebarCounts(accessToken);
    } catch (err) {
      console.error('Failed to update read status:', err);
      // Revert optimistic state
      setEmails(prev => prev.map(m => ids.includes(m.id) ? { ...m, isUnread: isRead } : m));
      if (activeEmail && ids.includes(activeEmail.id)) {
        setActiveEmail(prev => prev ? { ...prev, isUnread: isRead } : null);
      }
    }
  };

  // Save drafts
  const handleSaveDraft = async (to: string, subject: string, body: string, existingDraftId?: string): Promise<string | undefined> => {
    if (!accessToken) return;

    try {
      const raw = createRawEmail(to, subject, body, true);
      const payload = {
        message: { raw }
      };

      if (existingDraftId) {
        const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/drafts/${existingDraftId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          fetchSidebarCounts(accessToken);
          return data.id;
        }
      } else {
        const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/drafts`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          fetchSidebarCounts(accessToken);
          return data.id;
        }
      }
    } catch (err) {
      console.error('Failed to save draft:', err);
    }
    return existingDraftId;
  };

  // Send email (Deletes intermediate drafts if present)
  const handleSendEmail = async (to: string, subject: string, body: string, intermediateDraftId?: string) => {
    if (!accessToken) return;

    try {
      const raw = createRawEmail(to, subject, body);
      
      if (intermediateDraftId) {
        // If we have an active draft ID, send the draft directly
        const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/drafts/send`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ id: intermediateDraftId })
        });
        if (!res.ok) throw new Error('Failed to send draft');
      } else {
        // Send as a new individual message
        const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/send`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ raw })
        });
        if (!res.ok) throw new Error('Failed to send message');
      }

      // Sync and toast reload
      fetchEmails(accessToken, currentFolder, searchTerm, currentPageToken, selectedLabel);
    } catch (err) {
      console.error('Error sending email:', err);
      throw err;
    }
  };

  // Compose buttons actions
  const handleComposeClick = () => {
    setComposeConfig({
      isOpen: true,
      initialTo: '',
      initialSubject: '',
      initialBody: '',
      initialDraftId: undefined
    });
  };

  // Draft click to compose
  const handleDraftClick = (draft: ParsedEmail) => {
    setComposeConfig({
      isOpen: true,
      initialTo: draft.to,
      initialSubject: draft.subject,
      initialBody: draft.bodyText,
      initialDraftId: draft.id
    });
  };

  // Reply handler
  const handleReply = (to: string, subject: string, originalBody: string, presetBody?: string) => {
    const formattedSubject = subject.toLowerCase().startsWith('re:') ? subject : `Re: ${subject}`;
    const quotedBody = `\n\nOn ${new Date().toLocaleString()}, <${to}> wrote:\n> ` + originalBody.replace(/\n/g, '\n> ');
    const finalBody = presetBody ? `${presetBody}${quotedBody}` : quotedBody;
    
    setComposeConfig({
      isOpen: true,
      initialTo: to,
      initialSubject: formattedSubject,
      initialBody: finalBody
    });
  };

  // Forward handler
  const handleForward = (subject: string, originalBody: string) => {
    const formattedSubject = subject.toLowerCase().startsWith('fwd:') ? subject : `Fwd: ${subject}`;
    const forwardedBody = `\n\n---------- Forwarded message ----------\nSubject: ${subject}\n\n` + originalBody;

    setComposeConfig({
      isOpen: true,
      initialTo: '',
      initialSubject: formattedSubject,
      initialBody: forwardedBody
    });
  };

  // Pagination navigation
  const handleNextPage = () => {
    if (nextPageToken) {
      const nextIndex = pageIndex + 1;
      setPageIndex(nextIndex);
      setCurrentPageToken(nextPageToken);
      setPageHistory(prev => {
        const nextHist = [...prev];
        nextHist[nextIndex] = nextPageToken;
        return nextHist;
      });
    }
  };

  const handlePrevPage = () => {
    if (pageIndex > 0) {
      const prevIndex = pageIndex - 1;
      setPageIndex(prevIndex);
      setCurrentPageToken(pageHistory[prevIndex]);
    }
  };

  // Render Loading spinner during initial firebase state hook check
  if (authChecking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
        <p className="text-sm font-medium tracking-tight">Loading Google Account credentials...</p>
      </div>
    );
  }

  // Render Login state screen
  if (needsAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-gray-50 to-gray-100 p-6 select-none font-sans">
        <div className="w-full max-w-md bg-white border border-gray-100 rounded-3xl p-8 shadow-xl text-center flex flex-col items-center animate-in fade-in zoom-in-95 duration-200">
          {/* Authentic-looking Gmail App logo */}
          <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center shadow-inner border border-gray-100 mb-6">
            <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4Z" fill="#F2F2F2"/>
              <path d="M22 6V8.5L12 14.5L2 8.5V6C2 4.9 2.9 4 4 4H20C21.1 4 22 4.9 22 6Z" fill="#EA4335"/>
              <path d="M2 18V8.5L12 14.5L22 8.5V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18Z" fill="#34A853" fillOpacity="0.1"/>
              <path d="M2 8.5V18C2 19.1 2.9 20 4 20H7V11L2 8.5Z" fill="#34A853"/>
              <path d="M22 8.5V18C22 19.1 21.1 20 20 20H17V11L22 8.5Z" fill="#4285F4"/>
              <path d="M12 14.5L7 11V20H17V11L12 14.5Z" fill="#FBBC05"/>
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">
            NIPA MAIL
          </h1>
          <p className="text-sm text-gray-500 max-w-sm leading-relaxed mb-8">
            Access, compose, and manage your emails inside a responsive, modern replica.
          </p>

          {error && (
            <div className="w-full mb-6 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3 text-left">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs text-red-700 leading-normal font-medium">{error}</p>
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-700 font-semibold border border-gray-200 shadow-sm py-3 px-6 rounded-2xl cursor-pointer transition-all focus:outline-none"
          >
            {isLoggingIn ? (
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            ) : (
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.66-.53-1.15-1.2-1.49-1.87z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
            )}
            <span className="text-sm font-semibold">Sign in with Google</span>
          </button>
        </div>
      </div>
    );
  }

  // Render Authed Application
  const theme = ACCENT_THEMES[accentColor] || ACCENT_THEMES.blue;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-gray-800">
      <Header
        user={user}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onRefresh={handleRefresh}
        onLogout={handleLogout}
        isSidebarOpen={isSidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onSettingsClick={() => setIsSettingsOpen(true)}
        onHelpClick={() => setIsHelpOpen(true)}
        accentColor={accentColor}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile sidebar overlay backdrop */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px] z-30 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar
          currentFolder={currentFolder}
          onFolderSelect={(folder) => {
            handleFolderSelect(folder);
            if (window.innerWidth < 768) {
              setSidebarOpen(false);
            }
          }}
          unreadCounts={unreadCounts}
          onComposeClick={() => {
            handleComposeClick();
            if (window.innerWidth < 768) {
              setSidebarOpen(false);
            }
          }}
          isOpen={isSidebarOpen}
          selectedLabel={selectedLabel}
          onLabelSelect={handleLabelSelect}
          accentColor={accentColor}
          activeRightTab={activeRightTab}
          onRightTabToggle={setActiveRightTab}
        />

        <main className="flex-1 min-w-0 bg-white relative">
          {error && (
            <div className="m-4 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3 text-left">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs text-red-700 leading-normal font-medium">
                {error}
                <button
                  onClick={handleRefresh}
                  className="mt-2 block font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Click here to retry
                </button>
              </div>
            </div>
          )}

          {activeEmail ? (
            <MailDetail
              email={activeEmail}
              onBack={() => setActiveEmail(null)}
              onDelete={(id) => handleDeleteEmails([id])}
              onMarkUnread={(id) => handleMarkReadStatus([id], false)}
              onToggleStar={handleToggleStar}
              onReply={handleReply}
              onForward={handleForward}
              accentColor={accentColor}
              personalDetails={personalDetails}
              replyLanguage={replyLanguage}
            />
          ) : (
            <MailList
              emails={emails}
              selectedEmailIds={selectedEmailIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAll={handleToggleSelectAll}
              onEmailClick={(email) => {
                if (currentFolder === 'DRAFT') {
                  handleDraftClick(email);
                } else {
                  setActiveEmail(email);
                  // Mark as read automatically when opened
                  if (email.isUnread) {
                    handleMarkReadStatus([email.id], true);
                  }
                }
              }}
              onToggleStar={handleToggleStar}
              onDeleteEmails={handleDeleteEmails}
              onMarkReadStatus={handleMarkReadStatus}
              folder={currentFolder}
              isLoading={isLoadingEmails}
              onRefresh={handleRefresh}
              onNextPage={handleNextPage}
              onPrevPage={handlePrevPage}
              hasMore={!!nextPageToken}
              hasPrev={pageIndex > 0}
              pageIndex={pageIndex}
              emailsPerPage={emailsPerPage}
              density={density}
              accentColor={accentColor}
              activeTab={activeTab}
              onTabChange={handleTabChange}
              totalCount={totalCount}
            />
          )}
        </main>

        {/* Right Panel Viewport */}
        {activeRightTab && (
          <RightPanel
            activeTab={activeRightTab}
            onClose={() => setActiveRightTab(null)}
            onQuickCompose={(email) => {
              setComposeConfig({
                isOpen: true,
                initialTo: email,
                initialSubject: '',
                initialBody: '',
                initialDraftId: undefined
              });
            }}
          />
        )}

        {/* Right Side Actions Bar */}
        <aside className="hidden md:flex w-14 bg-white border-l border-slate-100 flex-col items-center py-6 gap-6 shrink-0 select-none">
          <button
            onClick={() => setActiveRightTab(activeRightTab === 'calendar' ? null : 'calendar')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer focus:outline-none ${
              activeRightTab === 'calendar' 
                ? `${theme.bg} text-white shadow` 
                : `${theme.bgLight} ${theme.bgLightHover} ${theme.text}`
            }`}
            title="Calendar"
          >
            <Calendar className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveRightTab(activeRightTab === 'notes' ? null : 'notes')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer focus:outline-none ${
              activeRightTab === 'notes' 
                ? 'bg-yellow-500 text-white shadow' 
                : 'bg-yellow-50 hover:bg-yellow-100 text-yellow-600'
            }`}
            title="Keep Notes"
          >
            <Lightbulb className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveRightTab(activeRightTab === 'tasks' ? null : 'tasks')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer focus:outline-none ${
              activeRightTab === 'tasks' 
                ? 'bg-emerald-600 text-white shadow' 
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600'
            }`}
            title="Tasks"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveRightTab(activeRightTab === 'contacts' ? null : 'contacts')}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer focus:outline-none ${
              activeRightTab === 'contacts' 
                ? 'bg-red-600 text-white shadow' 
                : 'bg-red-50 hover:bg-red-100 text-red-600'
            }`}
            title="Contacts"
          >
            <MapPin className="w-4 h-4" />
          </button>
          <div className="mt-auto pt-4 border-t border-slate-100 w-8 flex justify-center">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="w-8 h-8 hover:bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer focus:outline-none" 
              title="Settings Shortcuts"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </aside>
      </div>

      {composeConfig.isOpen && (
        <ComposeModal
          onClose={() => setComposeConfig({ isOpen: false })}
          onSend={handleSendEmail}
          onSaveDraft={handleSaveDraft}
          initialTo={composeConfig.initialTo}
          initialSubject={composeConfig.initialSubject}
          initialBody={composeConfig.initialBody}
          initialDraftId={composeConfig.initialDraftId}
          signature={signature}
          accentColor={accentColor}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        density={density}
        setDensity={setDensity}
        signature={signature}
        setSignature={setSignature}
        accentColor={accentColor}
        setAccentColor={setAccentColor}
        personalDetails={personalDetails}
        setPersonalDetails={setPersonalDetails}
        aiEnabled={aiEnabled}
        setAiEnabled={setAiEnabled}
        replyLanguage={replyLanguage}
        setReplyLanguage={setReplyLanguage}
      />

      {/* Help Center Modal */}
      <HelpCenterModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
