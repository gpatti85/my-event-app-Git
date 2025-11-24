// api/gemini-search-trip.js (ES Module)
// Versione semplificata: richiede direttamente il formato CSV/testo da Gemini.

import * as dotenv from "dotenv";
if (process.env.NODE_ENV !== "production") {
  dotenv.config({ path: ".env.local" });
}

import { GoogleGenAI } from "@google/genai";

// Controllo delle env keys
const GEMINI_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_KEY) {
  console.warn("Missing GEMINI_API_KEY environment variable");
}

// Inizializza Gemini
const ai = new GoogleGenAI({ apiKey: GEMINI_KEY });

// Limiti di sicurezza
const MAX_OUTPUT_TOKENS = 1500;
const MAX_PLACES = 30;

// Rimosse le funzioni buildMyMapsCsv, buildMapsCsv e geocodeAddress

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Solo POST ammessi" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const destination = body?.query;
    const days = Math.max(1, parseInt(body?.days || 3, 10));

    if (!destination) {
      return res.status(400).json({ error: "Campo 'query' (es. 'Roma 3 giorni') mancante." });
    }

    // NUOVO PROMPT: Richiede l'output CSV diretto
    const prompt = `
Genera un itinerario di ${days} giorni per "${destination}" nel formato CSV, separato da punto e virgola (;).
Rispondi ESCLUSIVAMENTE con la tabella CSV (inclusa l'intestazione) e NULLA di altro.

L'intestazione DEVE essere:
Giorno;Nome Luogo;Descrizione Breve;Indirizzo/Zona Principale

Requisiti:
- Massimo 4-6 luoghi per giorno.
- Non inserire doppi apici (") o altri caratteri speciali nel testo per non rompere il CSV.
    `.trim();

    // Chiamata al modello
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: 0.2,
        tools: [{ googleSearch: { max_results: 3 } }],
      },
    });

    const candidate = response.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text;
    
    if (!text) {
      return res.status(500).json({ error: "Nessuna risposta valida da Gemini." });
    }

    // Il testo restituito è già il CSV desiderato. Rimuovi i marcatori Markdown se presenti.
    let csvResult = text.trim();
    if (csvResult.startsWith('```')) {
      // Rimuove '```csv' o '```text' o '```json' (i primi 3-7 caratteri)
      csvResult = csvResult.substring(csvResult.indexOf('\n') + 1).trim(); 
    }
    if (csvResult.endsWith('```')) {
      // Rimuove '```' alla fine
      csvResult = csvResult.substring(0, csvResult.length - 3).trim(); 
    }

    // Poiché non c'è parsing JSON, non ci sono dati strutturati da passare.
    // L'output del modello è il CSV.

    let sources = [];
    const groundingMetadata = candidate?.groundingMetadata;
    if (groundingMetadata?.groundingAttributions) {
      sources = groundingMetadata.groundingAttributions
        .map((a) => ({ uri: a.web?.uri, title: a.web?.title }))
        .filter((x) => x.uri && x.title)
        .slice(0, 5);
    }

    // Restituiamo il CSV in entrambi i campi (mapsCsv e myMapsCsv) per i download
    // e nel resultText per la visualizzazione.
    return res.status(200).json({
      result: null, // Nessun oggetto JSON strutturato
      resultText: csvResult, // Testo grezzo che è il CSV
      sources,
      myMapsCsv: csvResult, // CSV per download
      mapsCsv: csvResult,   // CSV per download
      placesCount: csvResult.split('\n').length - 1 // Conteggio stimato delle righe
    });

  } catch (err) {
    console.error("Errore API Trip:", err);
    return res.status(500).json({ error: `Errore lato server: ${err.message}` });
  }
}