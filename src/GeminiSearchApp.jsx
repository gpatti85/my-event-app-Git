import React, { useState } from "react";

const SEARCH_ICON_SVG = `
  <svg id="search-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24"
       viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
`;

const SPINNER_SVG = `
  <svg class="h-5 w-5 inline-block spinner" xmlns="http://www.w3.org/2000/svg"
       viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round">
    <path d="M21.5 2v3h-3"></path>
    <path d="M2.5 22v-3h3"></path>
    <path d="M21.5 3a9 9 0 0 0-18 0"></path>
    <path d="M2.5 21a9 9 0 0 0 18 0"></path>
  </svg>
`;

// Convertitore markdown -> HTML super basico
function markdownToHtml(mdText) {
  if (!mdText) return "";
  let html = mdText.replace(/\n\n/g, "<br><br>");
  html = html.replace(/\n/g, "<br>");

  // Bold
  html = html.replace(/\*\*(.*?)\*\*|__(.*?)__/g, "<strong>$1$2</strong>");
  // Italics
  html = html.replace(/\*(.*?)\*|_(.*?)_/g, "<em>$1$2</em>");

  // Titoli markdown
  html = html.replace(
    /<br><br>### (.*?)(<br>|$)/g,
    '</h3><h3 class="text-xl font-semibold mt-4 mb-2">$1'
  );
  html = html.replace(
    /<br><br>## (.*?)(<br>|$)/g,
    '</h2><h2 class="text-2xl font-bold mt-6 mb-3">$1'
  );
  html = html.replace(
    /<br><br># (.*?)(<br>|$)/g,
    '</h1><h1 class="text-3xl font-extrabold mt-8 mb-4">$1'
  );

  html = html.replace(/^(<br>)+/i, "");

  return html;
}

export default function GeminiSearchApp() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState({
    message: "",
    isError: false,
    isLoading: false,
  });
  const [resultText, setResultText] = useState("");
  const [sources, setSources] = useState([]);
  const [buttonIcon, setButtonIcon] = useState(SEARCH_ICON_SVG);
  const [disabled, setDisabled] = useState(false);

  const updateStatus = (message, isError = false, isLoading = false) => {
    setStatus({ message, isError, isLoading });
    if (isLoading) {
      setButtonIcon(SPINNER_SVG);
    } else {
      setButtonIcon(SEARCH_ICON_SVG);
    }
  };

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) {
      updateStatus("Per favore, inserisci una domanda da cercare.", true, false);
      return;
    }

    updateStatus("", false, true);
    setResultText("");
    setSources([]);
    setDisabled(true);

    try {
      const response = await fetch("/api/gemini-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });

      const text = await response.text();

      if (!response.ok) {
        let errorMessage = `Errore HTTP ${response.status}`;
        try {
          const errorJson = text ? JSON.parse(text) : null;
          if (errorJson?.error) {
            errorMessage = errorJson.error;
          }
        } catch {
          if (text) errorMessage = text;
        }
        throw new Error(errorMessage);
      }

      if (!text) {
        throw new Error("Risposta vuota dal server.");
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error("Risposta non in JSON:", text);
        throw new Error("Il server ha restituito una risposta non valida (non JSON).");
      }

      setResultText(data.result || "");
      setSources(data.sources || []);
      updateStatus("", false, false);
    } catch (e) {
      console.error("Errore durante la ricerca:", e);
      updateStatus(`Si è verificato un errore durante la ricerca: ${e.message}`, true, false);
    } finally {
      setDisabled(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const formattedText = markdownToHtml(resultText);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 sm:p-8 font-sans">
      <header className="w-full max-w-2xl text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Gemini Search &amp; Grounding
        </h1>
        <p className="text-gray-500">
          Chiedi qualsiasi cosa e ottieni risposte basate su Google Search.
        </p>
      </header>

      <div className="w-full max-w-2xl bg-white shadow-xl rounded-xl p-6 mb-4">
        <div className="flex space-x-3">
          <input
            type="text"
            className="flex-grow p-3 border border-gray-300 rounded-xl focus:ring-blue-600 focus:border-blue-600 transition duration-150"
            placeholder="Esempio: Quali sono i dati finanziari più recenti di Google?"
            aria-label="Casella di input per la query di ricerca"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={disabled}
          />
          <button
            className="flex items-center justify-center bg-blue-600 text-white p-3 rounded-xl shadow-md hover:bg-blue-700 transition duration-150 disabled:bg-blue-400"
            aria-label="Cerca"
            onClick={handleSearch}
            disabled={disabled}
          >
            <span dangerouslySetInnerHTML={{ __html: buttonIcon }} />
          </button>
        </div>
      </div>

      {/* Status message */}
      <div className="w-full max-w-2xl">
        {status.isLoading && (
          <div className="w-full p-4 text-center text-gray-500">
            <span dangerouslySetInnerHTML={{ __html: SPINNER_SVG }} />
            <span className="text-lg ml-2">Ricerca in corso...</span>
          </div>
        )}
        {!status.isLoading && status.message && (
          <div
            className={`w-full p-4 border rounded-xl mb-4 ${
              status.isError
                ? "bg-red-100 border-red-400 text-red-700"
                : "bg-green-100 border-green-400 text-green-700"
            }`}
            role="alert"
          >
            <p className="font-semibold">
              {status.isError ? "Errore:" : "Info:"}
            </p>
            <p>{status.message}</p>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="w-full max-w-2xl mt-8">
        {formattedText && (
          <div className="bg-white shadow-2xl rounded-xl p-6 transition-opacity duration-500">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">
              Risultato della Ricerca
            </h2>
            <div
              className="text-gray-700 leading-relaxed result-content"
              dangerouslySetInnerHTML={{ __html: formattedText }}
            />
            {sources && sources.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h3 className="text-lg font-medium text-gray-600 mb-3">
                  Fonti (Basato su Google Search):
                </h3>
                <ul className="space-y-2">
                  {sources.map((source, idx) => {
                    let hostname = "URL non valido";
                    try {
                      hostname = new URL(source.uri).hostname;
                    } catch (e) {
                      // ignore
                    }
                    return (
                      <li
                        key={idx}
                        className="flex items-start text-sm text-blue-600 transition duration-150"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5"
                        >
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                        </svg>
                        <a
                          href={source.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={source.title}
                          className="truncate hover:text-blue-800"
                        >
                          {source.title}{" "}
                          <span className="text-gray-500 hover:text-gray-600">
                            ({hostname})
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
