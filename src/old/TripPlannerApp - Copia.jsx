// src/TripPlannerApp.jsx
import React, { useState } from "react";
import axios from "axios";

// --- Configurazione API Gemini Corretta ---
// Utilizza il base URL per l'endpoint di generazione di contenuti
const API_BASE = import.meta.env.VITE_GEMINI_API_ENDPOINT || "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent";
const VITE_GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY; 

// Costruisci l'endpoint completo, includendo la chiave come parametro di query
const API_ENDPOINT = `${API_BASE}?key=${VITE_GEMINI_API_KEY}`;
// ------------------------------------------

export default function TripPlannerApp() {
	const [location, setLocation] = useState("");
	const [days, setDays] = useState(3);
	const [isLoading, setIsLoading] = useState(false);
	const [csvOutput, setCsvOutput] = useState("");
	const [error, setError] = useState(null);
	const [message, setMessage] = useState("");

	// Funzione per generare il prompt basato sull'input
	const generatePrompt = () => {
		if (!location || days < 1) {
			return null;
		}
		// Richiesta specifica per ottenere il formato WKT richiesto
		return `Crea un itinerario di ${days} giorni per la città di ${location}. 
			Per ogni punto di interesse, trova le coordinate geografiche precise e genera il risultato in un blocco di codice CSV con il formato esatto: WKT,nome,descrizione. 
			Il campo WKT deve essere nel formato "POINT (longitudine latitudine)".
			La colonna descrizione deve includere una breve descrizione e il giorno suggerito (Giorno X).`;
	};

	// Funzione per chiamare l'API di Gemini e ottenere il piano di viaggio
	const handleGeneratePlan = async () => {
		const prompt = generatePrompt();
		if (!prompt) {
			setError("Inserisci una località valida e il numero di giorni.");
			return;
		}

		setIsLoading(true);
		setCsvOutput("");
		setError(null);
		setMessage("");

		try {
			// Prepara il body della richiesta nel formato atteso dall'API di Gemini
			const requestBody = {
				contents: [{ parts: [{ text: prompt }] }],
			};

			// Esecuzione della chiamata API
			const response = await axios.post(
				API_ENDPOINT, // Usa l'endpoint con la chiave in query
				requestBody,
				{
					headers: {
						'Content-Type': 'application/json',
						// NON è più necessario l'header 'X-API-Key' se la chiave è in query
					},
				}
			);
			
			// Estrai il testo della risposta. Il formato esatto può variare, 
			// quindi cerchiamo in diversi campi di risposta.
			const text = response.data.text || 
						 response.data.candidates?.[0]?.content?.parts?.[0]?.text;

			if (!text) {
				throw new Error("Risposta dall'AI vuota.");
			}
			
			// Cerchiamo e isoliamo il blocco di codice CSV (richiesta all'AI)
			const csvMatch = text.match(/```csv\n([\s\S]*?)\n```/);
			
			if (csvMatch && csvMatch[1]) {
				setCsvOutput(csvMatch[1].trim());
				setMessage(`✅ Itinerario di ${days} giorni per ${location} generato con successo!`);
			} else {
				// Nessun blocco CSV trovato
				setCsvOutput(text.trim()); 
				setMessage("⚠️ L'AI ha generato una risposta, ma non è stato trovato il formato CSV richiesto. Potrebbe essere necessario un prompt più preciso o verificare l'output.");
			}

		} catch (err) {
			console.error("Errore Generazione Piano:", err);
            // L'errore generico è mantenuto, ma ora è meno probabile che sia dovuto a chiavi/endpoint
			setError("❌ Errore durante la generazione del piano di viaggio. Controlla la console per i dettagli.");
			setCsvOutput("");
		} finally {
			setIsLoading(false);
		}
	};
	
	// Funzione per il download del file
	const handleDownload = () => {
		if (!csvOutput) return;

		const filename = `${location.replace(/\s/g, '_')}_${days}days_WKT.csv`;
		const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
		const link = document.createElement("a");

		link.href = URL.createObjectURL(blob);
		link.setAttribute("download", filename);
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	return (
		<div className="space-y-8">
			{/* 1. INPUTS */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white/10 p-6 rounded-xl border border-gray-700">
				{/* Luogo */}
				<div className="md:col-span-2">
					<label className="block mb-2 text-lg font-medium text-gray-300">1. 🏙️ Luogo (Città, Nazione)</label>
					<input
						type="text"
						value={location}
						onChange={(e) => setLocation(e.target.value)}
						placeholder="Es. Varsavia, Roma, New York"
						className="w-full p-3 rounded-lg bg-gray-700 text-white border border-gray-600 focus:ring-red-500 focus:border-red-500 text-lg"
						disabled={isLoading}
					/>
				</div>
				
				{/* Giorni */}
				<div>
					<label className="block mb-2 text-lg font-medium text-gray-300">2. 🗓️ Giorni</label>
					<input
						type="number"
						value={days}
						onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 1))}
						min="1"
						className="w-full p-3 rounded-lg bg-gray-700 text-white border border-gray-600 focus:ring-red-500 focus:border-red-500 text-lg"
						disabled={isLoading}
					/>
				</div>
			</div>
			
			{/* 3. GENERA FILE */}
			<button
				onClick={handleGeneratePlan}
				className={`w-full py-4 rounded-xl font-extrabold text-xl transition duration-200 shadow-2xl ${
					isLoading ? 'bg-gray-500 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 shadow-red-500/50 transform hover:scale-[1.01]'
				}`}
				disabled={isLoading || !location || days < 1}
			>
				{isLoading ? (
					<span className="flex items-center justify-center gap-3">
						<svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">...</svg>
						Generazione Itinerario...
					</span>
				) : (
					<span className="flex items-center justify-center gap-3">
						✨ Genera File in Formato CSV - WKT
					</span>
				)}
			</button>

			{/* MESSAGGI DI STATO */}
			{(message || error) && (
				<div className={`p-4 rounded-lg text-lg font-semibold ${error ? 'bg-red-800 text-white' : 'bg-green-800 text-white'}`}>
					{error ? `ERRORE: ${error}` : message}
				</div>
			)}
			
			{/* RISULTATO CSV */}
			{csvOutput && (
				<div className="bg-gray-800 p-6 rounded-xl border border-red-600/50">
					<h3 className="text-2xl font-bold mb-4 text-red-300 flex justify-between items-center">
						<span>📂 Risultato CSV - WKT Pronto</span>
						<button
							onClick={handleDownload}
							className="bg-red-500 text-white px-5 py-2 rounded-full font-semibold hover:bg-red-600 transition duration-150 text-base shadow-lg"
						>
							⬇️ Scarica File .csv
						</button>
					</h3>
					<p className="text-gray-400 mb-3">Copia il testo qui sotto e importalo in Google My Maps (Le tue Mappe).</p>
					<div className="bg-black/70 p-4 rounded-lg overflow-x-auto max-h-96">
						<pre className="text-sm text-green-300 whitespace-pre-wrap font-mono">{csvOutput}</pre>
					</div>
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