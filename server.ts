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
  app.post("/api/chat", async (req, res) => {
    try {
      const { prompt, image } = req.body;
      if (!prompt && !image) return res.status(400).json({ error: "Input is required" });

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API key is not configured. Please add it in Settings > Secrets." });
      }

      const parts = [];
      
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

      if (prompt) {
        parts.push({ text: `ROLE: Expert Summarizer.
INSTRUCTIONS:
1. Summarize the following input clearly.
2. REMOVE all "task lists", "to-do items", or "actionable tasks" from the response. Focus strictly on information and concepts.
3. Use Markdown headings (## Subheading).
4. Group all "meanings", "definitions", or "contextual background" into a single final section titled "## Meanings and Context".
5. Keep the tone professional and concise.

Request: ${prompt}` });
      } else if (image) {
        parts.push({ text: "Please provide a detailed summary of this image. Follow these constraints: 1. Use markdown headings for sections. 2. Remove any identified task lists. 3. Group all identified terms or meanings into a final 'Meanings and Context' section at the end. 4. Underline headings where possible." });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview", 
        contents: { parts },
      });

      if (!response.text) {
        throw new Error("No text response from Gemini");
      }

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      
      // Check for specific error types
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

      res.status(500).json({ error: "Failed to generate content: " + (error.message || "Unknown error") });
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
