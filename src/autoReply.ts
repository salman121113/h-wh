import { parseGmailMessage, createRawEmail } from './utils';

// We need a set to keep track of emails we've already replied to in this session
const processedEmailIds = new Set<string>();

export const startAutoReplyService = (accessToken: string, personalDetails: string, replyLanguage: string) => {
  console.log("Starting AutoReply Service with AI Enabled...");

  // Run every 60 seconds
  const intervalId = setInterval(async () => {
    try {
      // 1. Fetch unread emails in inbox
      const query = "is:unread label:inbox";
      const msgUrl = `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5&q=${encodeURIComponent(query)}`;

      const response = await fetch(msgUrl, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!response.ok) return;

      const data = await response.json();
      if (!data.messages || data.messages.length === 0) return;

      // 2. Process each unread email
      for (const m of data.messages) {
        if (processedEmailIds.has(m.id)) continue;
        processedEmailIds.add(m.id);

        console.log("Processing unread email for auto-reply:", m.id);

        const mRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });

        if (!mRes.ok) continue;

        const mData = await mRes.json();
        const parsed = parseGmailMessage(mData);

        if (!parsed.fromEmail) continue;

        // 3. Send to AI for analysis
        const aiResponse = await fetch('/api/ai/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            subject: parsed.subject,
            sender: `${parsed.fromName} <${parsed.fromEmail}>`,
            body: parsed.bodyText || parsed.snippet,
            personalDetails,
            replyLanguage
          }),
        });

        if (!aiResponse.ok) continue;
        const analysis = await aiResponse.json();

        // 4. Construct the reply email
        let replyText = "";
        if (replyLanguage === 'english' && analysis.englishReply) {
          replyText = `${analysis.englishReply}\n\n--\nSent automatically by Nipa Agent`;
        } else if (replyLanguage === 'bengali' && analysis.bengaliReply) {
          replyText = `${analysis.bengaliReply}\n\n--\nSent automatically by Nipa Agent`;
        } else if (replyLanguage === 'auto') {
          const autoReply = analysis.englishReply || analysis.bengaliReply;
          replyText = `${autoReply}\n\n--\nSent automatically by Nipa Agent`;
        } else {
          replyText = `[English Response]\n${analysis.englishReply}\n\n[বাংলা উত্তর]\n${analysis.bengaliReply}\n\n--\nSent automatically by Nipa Agent`;
        }
        
        const subject = parsed.subject.startsWith("Re:") ? parsed.subject : `Re: ${parsed.subject}`;
        const raw = createRawEmail(parsed.fromEmail, subject, replyText);

        // 5. Send the reply via Gmail API
        await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/send`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ raw })
        });

        console.log(`Auto-replied to ${parsed.fromEmail}`);

        // 6. Mark as read
        await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/batchModify`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ids: [m.id],
            removeLabelIds: ['UNREAD']
          })
        });
      }
    } catch (err) {
      console.error("AutoReply Service Error:", err);
    }
  }, 60000); // Check every minute

  return () => clearInterval(intervalId);
};
