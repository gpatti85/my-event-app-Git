// api/gemini-search.js

import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Solo richieste POST ammesse." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const query = body?.query;

    if (!query) {
      return res.status(400).json({ error: "Campo 'query' mancante." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res
        .status(500)
        .json({ error: "Variabile GEMINI_API_KEY non configurata." });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      // NB: se usi tools, dipende dalla versione SDK
    });

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: query }] }],
      systemInstruction: {
        parts: [
          {
            text: "Rispondi in modo conciso e informativo alla query dell'utente. Utilizza un tono amichevole e professionale.",
          },
        ],
      },
      // tools: [{ googleSearch: {} }], // <-- questa parte dipende dalla versione SDK
    });

    const candidate = result.response?.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text || "";

    let sources = [];
    const groundingMetadata = candidate?.groundingMetadata;
    if (groundingMetadata?.groundingAttributions) {
      sources = groundingMetadata.groundingAttributions
        .map((attr) => ({
          uri: attr.web?.uri,
          title: attr.web?.title,
        }))
        .filter((s) => s.uri && s.title)
        .slice(0, 3);
    }

    return res.status(200).json({ result: text, sources });
  } catch (error) {
    console.error("Errore API Gemini:", error);
    return res
      .status(500)
      .json({ error: "Errore durante la comunicazione con l'API di Gemini." });
  }
}
