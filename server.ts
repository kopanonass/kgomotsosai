import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "AI Backend is running", timestamp: new Date().toISOString() });
  });

  app.post("/api/chat", async (req, res) => {
    console.log("Received chat request:", { prompt: req.body.prompt?.substring(0, 50) + "...", hasImage: !!req.body.image });
    
    try {
      const { prompt, image } = req.body;
      if (!prompt && !image) return res.status(400).json({ error: "Input is required" });

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.error("CRITICAL: Missing GEMINI_API_KEY environment variable");
        return res.status(500).json({ error: "Gemini API key is not configured on the server. Please check your environment variables." });
      }

      // Fresh initialization
      const chatAi = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const contents: any[] = [];
      const parts: any[] = [];
      
      if (image) {
        const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          parts.push({
            inlineData: {
              mimeType: matches[1],
              data: matches[2],
            },
          });
        }
      }

      const systemPrompt = `ROLE: Expert Summarizer.
INSTRUCTIONS:
1. Summarize the input clearly.
2. REMOVE all "task lists" or "to-do items". Focus strictly on information.
3. Use Markdown headings.
4. Group "meanings" or "context" into a final "## Meanings and Context" section.`;

      if (prompt) {
        parts.push({ text: `${systemPrompt}\n\nRequest: ${prompt}` });
      } else if (image) {
        parts.push({ text: `${systemPrompt}\n\nPlease provide a detailed summary of this image.` });
      }

      contents.push({ role: "user", parts });

      console.log("Calling Gemini API (model: gemini-1.5-flash)...");
      const response = await chatAi.models.generateContent({
        model: "gemini-1.5-flash", 
        contents,
      });

      if (!response.text) {
        console.error("Gemini returned empty text response", response);
        throw new Error("No text response received from AI");
      }

      console.log("Success: AI response generated");
      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error Detail:", {
        message: error.message,
        status: error.status,
        statusText: error.statusText
      });
      
      const errorMessage = error.message || String(error);
      
      if (error.status === 429 || errorMessage.includes("429") || errorMessage.includes("quota")) {
        return res.status(429).json({ error: "Quota exceeded. Please upgrade or try again in a minute." });
      }

      if (error.status === 503 || errorMessage.includes("503") || errorMessage.includes("high demand")) {
        return res.status(503).json({ error: "The AI is currently under high demand. Please try again in a few seconds." });
      }
      
      if (error.status === 403 || error.status === 401 || errorMessage.includes("API key")) {
        return res.status(403).json({ error: "API Key issue. Please check your Gemini API key in Settings > Secrets." });
      }

      const status = error.status || 500;
      res.status(status).json({ 
        error: "Internal failure: " + errorMessage,
        details: error.statusText || undefined
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
