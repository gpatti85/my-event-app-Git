// src/GeminiSearchAppTrip.jsx
import React, { useState } from "react";
import axios from "axios";

// componente
export default function GeminiSearchAppTrip() {
  const [query, setQuery] = useState("");
  const [days, setDays] = useState(4); 
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [resultText, setResultText] = useState("");
  const [structured, setStructured] = useState(null); // Ignorato
  const [myMapsCsv, setMyMapsCsv] = useState("");
  const [mapsCsv, setMapsCsv] = useState("");
  const [sources, setSources] = useState([]);

  const handleSearch = async () => {
    if (!query.trim()) {
      setStatus("Inserisci luogo + giorni (es. 'Varsavia 4 giorni').");
      return;
    }
    setLoading(true);
    setStatus("");
    setResultText("");
    setStructured(null);
    setMyMapsCsv("");
    setMapsCsv("");
    setSources([]);

    try {
      const resp = await axios.post("/api/gemini-search-trip", { query: query.trim(), days });
      const data = resp.data;
      if (data.error) {
        setStatus(`Errore: ${data.error}`);
        setLoading(false);
        return;
      }

      // La risposta contiene direttamente il CSV in resultText, mapsCsv e myMapsCsv
      setResultText(data.resultText || ""); 
      setSources(data.sources || []);
      setMyMapsCsv(data.myMapsCsv || "");
      setMapsCsv(data.mapsCsv || "");
      setStatus(`Generati ${data.placesCount || 0} luoghi (righe CSV). Scarica il file qui sotto.`);

    } catch (err) {
      console.error(err);
      setStatus("Errore durante la generazione. Controlla API key/endpoint.");
    } finally {
      setLoading(false);
    }
  };

  // download helper
  const downloadFile = (content, filename) => {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-4">✈️ Gemini Trip Planner (CSV Diretto)</h2>

      <label className="block mb-2">1. 🏙️ Luogo (Città, Nazione)</label>
      <input 
        value={query} 
        onChange={(e) => setQuery(e.target.value)} 
        className="w-full p-2 border rounded mb-3" 
        placeholder="Es. Varsavia" 
      />

      <label className="block mb-2">2. 🗓️ Giorni</label>
      <input 
        type="number" 
        value={days} 
        min={1} 
        onChange={(e) => setDays(Math.max(1, Number(e.target.value || 1)))} 
        className="w-32 p-2 border rounded mb-4" 
      />

      <div className="flex gap-3">
        {/* Pulsante di Generazione */}
        <button onClick={handleSearch} disabled={loading} className="bg-red-600 text-white px-4 py-2 rounded">
          {loading ? "Generazione..." : "✨ Genera CSV"}
        </button>
        {/* Pulsante di Download */}
        {mapsCsv && (
          <button 
            onClick={() => downloadFile(mapsCsv, `${query.replace(/\s+/g,'_')}_itinerario.csv`)} 
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            ⬇️ Scarica CSV
          </button>
        )}
      </div>

      {status && <div className="mt-4 p-3 bg-gray-100 rounded">{status}</div>}

      {sources?.length > 0 && (
        <div className="mt-4">
          <h4 className="font-semibold">Fonti (grounding):</h4>
          <ul className="list-disc pl-5 text-sm">
            {sources.map((s, i) => (
              <li key={i}><a href={s.uri} target="_blank" rel="noreferrer" className="text-blue-600">{s.title || s.uri}</a></li>
            ))}
          </ul>
        </div>
      )}

      {/* TESTO GREZZO (CSV) DAL MODELLO */}
      {resultText && (
        <div className="mt-4">
          <h4 className="font-semibold">Risultato della Ricerca (CSV):</h4>
          <pre className="bg-black text-green-200 p-3 rounded max-h-96 overflow-auto text-sm whitespace-pre-wrap">{resultText}</pre>
        </div>
      )}
	  {/* ISTRUZIONI */}
			<div className="bg-white/5 p-6 rounded-xl border border-gray-700 space-y-3">
				<h3 className="text-xl font-bold text-gray-300">Come Usare il File CSV - WKT</h3>
				<ol className="list-decimal list-inside text-gray-400 space-y-2 ml-4">
					<li>Salva il contenuto del box **Risultato CSV** come file `.csv` (es. `itinerario.csv`).</li>
					<li>Vai su **Google Maps** e apri il menu <b className="text-white">"I tuoi luoghi"</b> &gt; <b className="text-white">"Mappe"</b>.</li>
					<li>Clicca su <b className="text-white">"Crea Mappa"</b> e poi <b className="text-white">"Importa"</b>.</li>
					<li>Carica il file `.csv`. Seleziona la colonna <b className="text-white">WKT</b> per la posizione e la colonna <b className="text-white">nome</b> per il titolo.</li>
					<li>Vedrai tutti i punti di interesse sulla tua mappa!</li>
				</ol>
			</div>
    </div>
  );
}