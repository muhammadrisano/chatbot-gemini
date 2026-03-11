import "dotenv/config";
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url';
import { GoogleGenAI } from "@google/genai";

// setupt __dirname untuk ESM (import style)

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express()
// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

const GEMINI_MODEL = "gemini-2.5-flash"

app.use(cors())
app.use(express.json())

app.use(express.static(path.join(__dirname, 'public')));

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;
  try {
      if(!Array.isArray(conversation)) throw new Error("Messages mus be a array!");
      const contents = conversation.map(({role, text}) => ({
        role,
        parts: [{text}]
      }))
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config:{
          temperature: 0.9,
          systemInstruction: "Jawab hanya menggunakan bahasa Indonesia",
        }
      })
      res.status(200).json({
        result: response.text
      })
  } catch (error) {
    console.log(error);
    
    res.status(500).json({ error: error.message });
  }
}
)
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Gemini Chatbot running on port ${PORT}`);
});

