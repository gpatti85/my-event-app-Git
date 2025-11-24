import React, { useState } from "react";

export default function TripPlannerApp() {
  const [location, setLocation] = useState("");
  const [days, setDays] = useState(3);
  const [isLoading, setIsLoading] = useState(false);
  const [tableData, setTableData] = useState([]); // Qui salviamo i dati pronti per la tabella
  const [rawText, setRawText] = useState("");     // Qui teniamo il testo originale
  const [error, setError] = useState(null);

  const handleGeneratePlan = async () => {
    if (!location || days < 1) return;

    setIsLoading(true);
    setError(null);
    setTableData([]);
    setRawText("");

    try {
      const response = await fetch("/api/gemini-search-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: location, days: days })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Errore server");

      const text = data.result || "";
      setRawText(text);

      // --- PARSING: Trasforma il testo in dati per la tabella ---
      const rows = text
        .split("\n")                // Dividi per righe
        .filter(line => line.includes(";")) // Tieni solo le righe che hanno il separatore
        .map(line => {
          const parts = line.split(";");
          return {
            giorno: parts[0]?.trim(),
            nome: parts[1]?.trim(),
            descrizione: parts[2]?.trim(),
            indirizzo: parts[3]?.trim()
          };
        });

      if (rows.length === 0) {
        setError("L'AI ha risposto, ma non nel formato corretto. Riprova.");
      } else {
        setTableData(rows);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">🗺️ Generatore Itinerari</h1>

      {/* INPUTS */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Città (es. Tokyo, Parigi)"
          className="flex-grow p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="number"
          value={days}
          onChange={(e) => setDays(e.target.value)}
          min="1" max="10"
          className="w-24 p-3 border rounded-lg shadow-sm"
        />
        <button
          onClick={handleGeneratePlan}
          disabled={isLoading || !location}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? "Generazione..." : "Crea Piano"}
        </button>
      </div>

      {/* ERRORI */}
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6 border border-red-200">
          {error}
        </div>
      )}

      {/* TABELLA RISULTATI */}
      {tableData.length > 0 && (
        <div className="overflow-x-auto shadow-xl rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Giorno</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Luogo</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Descrizione</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Indirizzo / Zona</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tableData.map((row, index) => (
                <tr key={index} className="hover:bg-blue-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 text-center">{row.giorno}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-bold text-blue-700">{row.nome}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{row.descrizione}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 italic">{row.indirizzo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* AREA RAW TEXT (Utile per copia-incollare in Excel se serve) */}
      {rawText && (
        <div className="mt-8">
          <details>
            <summary className="cursor-pointer text-gray-500 hover:text-gray-700 text-sm font-medium">
              Mostra formato CSV grezzo (per Excel)
            </summary>
            <textarea
              readOnly
              value={"Giorno;Nome Luogo;Descrizione;Indirizzo\n" + rawText}
              className="w-full h-40 mt-2 p-4 bg-gray-800 text-green-400 font-mono text-xs rounded-lg"
            />
          </details>
        </div>
      )}
    </div>
  );
}