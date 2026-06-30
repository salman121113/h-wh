import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import fs from "fs";

dotenv.config();

// Initialize Firebase Admin (Backend persistence)
try {
  if (!getApps().length) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      initializeApp({
        credential: cert(serviceAccount),
      });
      console.log("Firebase Admin initialized via ENV successfully.");
    } else {
      const serviceAccountPath = path.resolve(process.cwd(), "service-account.json");
      if (fs.existsSync(serviceAccountPath)) {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf-8"));
        initializeApp({
          credential: cert(serviceAccount),
        });
        console.log("Firebase Admin initialized via file successfully.");
      } else {
        console.warn("service-account.json not found and FIREBASE_SERVICE_ACCOUNT env not set. Firebase Admin is NOT initialized.");
      }
    }
  }
} catch (error) {
  console.error("Firebase Admin initialization error:", error);
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: "Payload too large" });
  }
  next();
});

// Initialize Gemini client using Google Gen AI SDK
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set. Please add it in your Secrets/Settings.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// API Endpoint: Automated Email Webhook & Reply Generator
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { subject, sender, body, personalDetails, replyLanguage = "both" } = req.body;

    if (!body && !subject) {
      return res.status(400).json({ error: "Missing email content to analyze." });
    }

    const prompt = `
      Incoming Email:
      SENDER: ${sender || "Unknown"}
      SUBJECT: ${subject || "(No Subject)"}
      EMAIL BODY:
      ${body || "(No content)"}

      ${personalDetails ? `Personal Details / Context to base the reply on:\n${personalDetails}` : ""}
    `;

    // Try the specific API key first, then fallback
    const keysToTry = [
      "AIzaSyAJqYkubNjQmbtIi-KGJvH0R98v155GAb0",
      process.env.GEMINI_API_KEY1,
      process.env.GEMINI_API_KEY
    ].filter(Boolean) as string[];

    const modelsToTry = [
      "gemini-3.5-flash",
      "gemini-2.5-flash",
      "gemini-1.5-flash",
      "gemini-1.5-flash-latest"
    ];

    let lastError: any = null;
    let resultText: string | null = null;

    let languageInstruction = "You MUST provide two separate replies: first the English reply, and second the Bengali reply. Keep them separate and do not mix the languages.";
    let properties: any = {
      englishReply: { type: "STRING", description: "The polite, direct reply to the email in English. Use emojis." },
      bengaliReply: { type: "STRING", description: "The polite, direct reply to the email translated to Bengali. Use emojis." }
    };
    let requiredFields = ["englishReply", "bengaliReply"];

    if (replyLanguage === "english") {
      languageInstruction = "You MUST provide the reply ONLY in English.";
      properties = { englishReply: properties.englishReply };
      requiredFields = ["englishReply"];
    } else if (replyLanguage === "bengali") {
      languageInstruction = "You MUST provide the reply ONLY in Bengali.";
      properties = { bengaliReply: properties.bengaliReply };
      requiredFields = ["bengaliReply"];
    } else if (replyLanguage === "auto") {
      languageInstruction = "You MUST detect the language of the incoming email. If the email is in Bengali, provide ONLY a Bengali reply. If the email is in English or any other language, provide ONLY an English reply.";
      properties = {
        englishReply: { type: "STRING", description: "The polite, direct reply to the email in English. Leave empty if the email was in Bengali. Use emojis." },
        bengaliReply: { type: "STRING", description: "The polite, direct reply to the email translated to Bengali. Leave empty if the email was in English. Use emojis." }
      };
      requiredFields = []; // Both can be optional, model will choose one
    }

    const systemInstruction = `You are Nipa Agent, a highly capable and professional automated email responder. Your job is to read incoming emails, filter out any bad language or nonsense, and automatically generate a polite, direct reply. If personal details or context are provided, you MUST use them to answer relevant questions in the email accurately. Your response should be warm, professional, and use appropriate emojis. ${languageInstruction}`;

    const schema = {
      type: "OBJECT",
      properties: properties,
      required: requiredFields
    };

    for (const key of keysToTry) {
      for (const model of modelsToTry) {
        try {
          console.log(`Attempting native REST API call with key (...${key.slice(-6)}) and model: ${model}`);
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
          const requestBody = {
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: { parts: [{ text: systemInstruction }] },
            generationConfig: {
              responseMimeType: "application/json",
              responseSchema: schema
            }
          };

          const restResponse = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody),
          });

          if (restResponse.ok) {
            const resJson = await restResponse.json() as any;
            const text = resJson?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              resultText = text;
              console.log(`Native REST API succeeded using model: ${model}`);
              break;
            }
          } else {
            const errBody = await restResponse.json().catch(() => ({}));
            throw new Error(errBody?.error?.message || `HTTP ${restResponse.status}`);
          }
        } catch (err: any) {
          console.warn(`REST failed with key ...${key.slice(-6)} and model ${model}:`, err.message || err);
          lastError = err;
        }

        if (resultText) break;
      }
      if (resultText) break;
    }

    if (!resultText) {
      throw lastError || new Error("All tried API keys and models returned an error.");
    }

    const analysis = JSON.parse(resultText);

    // Automation: Save incoming email & reply to Firebase Firestore
    if (getApps().length) {
      try {
        const db = getFirestore();
        await db.collection("auto_replies").add({
          sender: sender || "Unknown",
          subject: subject || "(No Subject)",
          body: body || "(No content)",
          englishReply: analysis.englishReply,
          bengaliReply: analysis.bengaliReply,
          timestamp: FieldValue.serverTimestamp()
        });
        console.log("Automation: Saved to Firebase Firestore.");
      } catch (fbErr) {
        console.error("Firebase Save Error:", fbErr);
      }
    }

    res.json(analysis);

  } catch (error: any) {
    console.error("AI Analysis Final Error:", error);
    res.status(500).json({ 
      error: error.message || "Failed to analyze email using AI." 
    });
  }
});

// Vite middleware configuration for full-stack SPA serving
async function setupVite() {
  if (process.env.VERCEL) return;

  if (process.env.NODE_ENV !== "production") {
    console.log("Running in DEVELOPMENT mode with Vite Middleware...");
    const viteModule = await import("vite");
    const vite = await viteModule.createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Running in PRODUCTION mode serving static files...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Only start the listener if we're not running in a serverless environment like Vercel
  if (!process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on http://0.0.0.0:${PORT}`);
    });
  }
}

setupVite();

export default app;
