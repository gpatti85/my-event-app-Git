// src/App.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
// Import del nuovo componente AI
import GeminiSearchApp from "./GeminiSearchApp";
import GeminiSearchAppTrip from "./GeminiSearchAppTrip";

const SHOW_LOGS = import.meta.env.VITE_log === "1";
import image from "./6.png";

const EVENTS_CSV = "eventManagement.csv";

// =========================================================
// 0. HELPER CSV / STRINGHE
// =========================================================
const csvClean = (txt) =>
  (txt ?? "")
    .toString()
    .replace(/[\r\n]/g, " ")
    .replace(/;/g, " ")
    .trim();

const parseEventsCsv = (content) => {
  const rows = content.split("\n").map((r) => r.trim()).filter(Boolean);
  if (rows.length === 0) return [];
  const dataRows = rows.slice(1); // scarta header

  const events = [];
  for (const row of dataRows) {
    const cols = row.split(";");
    if (cols.length < 7) continue;
    const [
      id,
      eventDate,
	  eventTime,
      eventName,
      eventDescription,
      eventAddress,
      ticketDriveId,
      ticketFilename,
    ] = cols;
    events.push({
      id,
      eventDate,
	   eventTime,       // ⏰ NUOVO
      eventName,
      eventDescription,
      eventAddress,
      ticketDriveId,
      ticketFilename,
    });
  }
  events.sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate));
  return events;
};

const buildEventsCsv = (events) => {
  const header =
    "id;eventDate;eventTime;eventName;eventDescription;eventAddress;ticketDriveId;ticketFilename";
  const rows = events.map((e) =>
    [
      csvClean(e.id),
      csvClean(e.eventDate),
	  csvClean(e.eventTime || ""), // ⏰ NUOVO (può essere vuoto)
      csvClean(e.eventName),
      csvClean(e.eventDescription),
      csvClean(e.eventAddress),
      csvClean(e.ticketDriveId),
      csvClean(e.ticketFilename),
    ].join(";")
  );
  return [header, ...rows].join("\n");
};

// =========================================================
// 1. HOME COMPONENT
// =========================================================
function Home({ onViewChange }) {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-cover bg-center text-white p-4 font-sans"
      style={{ backgroundImage: `url(${image})` }}
    >
      <div className="text-center bg-black bg-opacity-70 backdrop-blur-sm p-12 rounded-2xl shadow-2xl border border-white/10">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-10 tracking-widest uppercase text-indigo-300">
          CONTINUA A VIAGGIARE
        </h1>
        <p className="text-xl mb-12 text-gray-200">
          Gestisci i tuoi eventi, i ticket e scopri nuove avventure con l'AI.
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-6">
          <button
            onClick={() => onViewChange("gemini")}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-4 px-10 rounded-full shadow-xl transition duration-300 transform hover:scale-105 text-xl tracking-wider uppercase"
          >
            🔮 Ricerca Gemini AI
          </button>
          <button
            onClick={() => onViewChange("events")}
            className="bg-gradient-to-r from-teal-500 to-green-600 hover:from-teal-600 hover:to-green-700 text-white font-bold py-4 px-10 rounded-full shadow-xl transition duration-300 transform hover:scale-105 text-xl tracking-wider uppercase"
          >
            🎟️ Event Manager
          </button>
          <button
            onClick={() => onViewChange("ticket-transport")}
            className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-bold py-4 px-10 rounded-full shadow-xl transition duration-300 transform hover:scale-105 text-xl tracking-wider uppercase"
          >
            🚆 Ticket Transport
          </button>
          <button
            onClick={() => onViewChange("trip-planner")}
            className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white font-bold py-4 px-10 rounded-full shadow-xl transition duration-300 transform hover:scale-105 text-xl tracking-wider uppercase"
          >
            🗺️ Trip Planner
          </button>
        </div>
      </div>
    </div>
  );
}

// =========================================================
// 2. GEMINI SEARCH PAGE
// =========================================================
function GeminiSearchPage({ onViewChange }) {
  return (
    <div className="p-4 md:p-10 bg-gray-900 min-h-screen font-sans text-gray-100">
      <button
        onClick={() => onViewChange("home")}
        className="mb-8 bg-red-600/90 text-white px-5 py-2 rounded-full font-semibold hover:bg-red-700 transition duration-150 shadow-lg flex items-center gap-2 border border-red-400/50"
      >
        <span className="text-xl leading-none">🏠</span> Torna alla Home
      </button>

      <div className="bg-white/5 backdrop-blur-xl p-6 md:p-12 rounded-3xl shadow-[0_0_50px_rgba(100,100,255,0.1)] w-full max-w-5xl mx-auto border border-indigo-500/20">
        <h1 className="text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-500 text-center leading-tight">
          🔮 Gemini AI Explorer
        </h1>
        <p className="text-center text-gray-400 mb-10 text-xl font-light border-b border-indigo-700/50 pb-6">
          Chiedi qualsiasi cosa e ottieni risposte approfondite con le fonti
          web.
        </p>
        <GeminiSearchApp />
      </div>
    </div>
  );
}

// =========================================================
// 3. TRIP PLANNER PAGE
// =========================================================
function TripPlannerPage({ onViewChange }) {
  return (
    <div className="p-4 md:p-10 bg-gray-900 min-h-screen font-sans text-gray-100">
      <button
        onClick={() => onViewChange("home")}
        className="mb-8 bg-red-600/90 text-white px-5 py-2 rounded-full font-semibold hover:bg-red-700 transition duration-150 shadow-lg flex items-center gap-2 border border-red-400/50"
      >
        <span className="text-xl leading-none">🏠</span> Torna alla Home
      </button>

      <div className="bg-white/5 backdrop-blur-xl p-6 md:p-12 rounded-3xl shadow-[0_0_50px_rgba(255,165,0,0.2)] w-full max-w-5xl mx-auto border border-yellow-500/20">
        <h1 className="text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500 text-center leading-tight">
          🗺️ Trip Planner AI
        </h1>
        <p className="text-center text-gray-400 mb-10 text-xl font-light border-b border-yellow-700/50 pb-6">
          Lascia che l'AI ti aiuti a creare il tuo itinerario perfetto.
        </p>
        <GeminiSearchAppTrip />
      </div>
    </div>
  );
}

// =========================================================
// 4. EVENT MANAGEMENT (USO CSV eventManagement.csv)
// =========================================================
function EventManagement({
  log,
  accessToken,
  setAccessToken,
  logMessages,
  fetchEvents,
  onViewChange,
  ...props
}) {
  const {
    selectedFolder,
    eventDate,
    setEventDate,
	    eventTime,        // ⏰ NUOVO
    setEventTime,     // ⏰ NUOVO
    eventName,
    setEventName,
    eventDescription,
    setEventDescription,
    eventAddress,
    setEventAddress,
    ticketFile,
    setTicketFile,
    events,
    viewMode,
    setViewMode,
    searchTerm,
    setSearchTerm,
    searchDateStart,
    setSearchDateStart,
    searchDateEnd,
    setSearchDateEnd,
    chooseFolder,
    handleSave,
    editingEvent,
    setEditingEvent,
    handleDelete,
	fileInputKey, // ✅ NUOVO PROP RICEVUTO
  } = props;

  // === NUOVO: FUNZIONE PER IL LINK CALENDAR ===
  const buildCalendarUrl = (event) => {
    const base = "https://www.google.com/calendar/render?action=TEMPLATE";

    // Sanitize data
    const text = encodeURIComponent(event.eventName);
    const location = encodeURIComponent(event.eventAddress || "");

    let dates = event.eventDate.replace(/-/g, ""); // YYYYMMDD

    // Format date for event with time (or all-day if no time)
    if (event.eventTime) {
      // Start time: YYYYMMDDTHHMMSS
      const startHour = event.eventTime.substring(0, 2);
      const startMinute = event.eventTime.substring(3, 5);
      const start = `${dates}T${startHour}${startMinute}00`;

      // End time: assuming a 1-hour duration
      const endDate = new Date(`${event.eventDate}T${event.eventTime}`);
      endDate.setHours(endDate.getHours() + 1);
      const endHour = String(endDate.getHours()).padStart(2, '0');
      const endMinute = String(endDate.getMinutes()).padStart(2, '0');
      
      // Check if the event spans multiple days
      const endDay = endDate.toISOString().substring(0, 10).replace(/-/g, "");
      
      const end = `${endDay}T${endHour}${endMinute}00`;
      
      dates = `${start}/${end}`;

    } else {
      // All-day event: YYYYMMDD/YYYYMMDD (day after)
      const dayAfter = new Date(event.eventDate);
      dayAfter.setDate(dayAfter.getDate() + 1);
      const dayAfterStr = dayAfter.toISOString().substring(0, 10).replace(/-/g, "");
      dates = `${dates}/${dayAfterStr}`;
    }

    const details = encodeURIComponent(
      (event.eventDescription || "") +
      (event.eventAddress ? `\n\nIndirizzo: ${event.eventAddress}` : "") +
      (event.eventTime ? `\n\nOra: ${event.eventTime}` : "")
    );

    return `${base}&text=${text}&dates=${dates}&details=${details}&location=${location}`;
  };
  // ===========================================

  const initTokenClient = () => {
    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        scope: "https://www.googleapis.com/auth/drive.file",
        callback: async (resp) => {
          if (resp?.access_token) {
            localStorage.setItem("drive_access_token", resp.access_token);
            setAccessToken(resp.access_token);
            log("✅ Accesso Google Drive effettuato!", "success");
            await chooseFolder(resp.access_token);
            await fetchEvents();
          } else {
            log("❌ Accesso negato.", "error");
          }
        },
      });
      client.requestAccessToken();
    } catch (error) {
      console.error(error);
      log("❌ Errore autenticazione Google", "error");
    }
  };

  const initClient = () => {
    if (!window.google) {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = initTokenClient;
      document.body.appendChild(script);
    } else {
      initTokenClient();
    }
  };

  return (
    <div className="p-4 md:p-10 bg-gray-50 min-h-screen font-sans">
      <header className="flex justify-between items-center mb-10 border-b pb-4">
        <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 flex items-center gap-3">
          <span className="text-teal-500">🎫</span> Event Manager Dashboard
        </h1>
        <button
          onClick={() => onViewChange("home")}
          className="bg-gray-700 text-white px-5 py-2 rounded-full font-semibold hover:bg-gray-800 transition duration-150 shadow-lg flex items-center gap-2"
        >
          <span className="text-xl leading-none">🏠</span> Home
        </button>
      </header>

      <div className="mb-10 p-6 bg-white rounded-xl shadow-2xl border-l-8 border-indigo-500/70">
        <h2 className="text-2xl font-bold mb-5 text-indigo-700 flex items-center gap-2">
          🔑 Accesso e Cartella Drive
        </h2>

        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={initClient}
            className={
              "px-6 py-3 rounded-xl font-bold transition duration-200 shadow-lg text-lg flex items-center gap-2 " +
              (!accessToken
                ? "bg-green-600 hover:bg-green-700 text-white"
                : !selectedFolder
                ? "bg-amber-500 hover:bg-amber-600 text-white"
                : "bg-gray-500 hover:bg-gray-600 text-white")
            }
          >
            <span className="text-xl">
              {!accessToken ? "🔐" : selectedFolder ? "✅" : "🟡"}
            </span>
            {!accessToken
              ? "Accedi a Google Drive"
              : selectedFolder
              ? "Connesso a Google Drive"
              : "Riprova / Completa connessione"}
          </button>

          {accessToken && selectedFolder && (
            <span className="text-gray-800 text-lg font-semibold bg-indigo-50 p-3 rounded-xl border border-indigo-300 flex items-center gap-2">
              <span className="text-indigo-600 text-xl">✅</span>
              Cartella Selezionata:{" "}
              <b className="text-indigo-800">{selectedFolder.name}</b>
            </span>
          )}

          <button
            onClick={() => fetchEvents()}
            className="mt-6 w-full bg-teal-500 text-white px-4 py-3 rounded-xl font-bold text-lg hover:bg-teal-600 transition duration-150 shadow-md"
          >
            🔄 Aggiorna Lista
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <div className="bg-white p-8 rounded-2xl shadow-2xl border-t-8 border-purple-600/80">
          <h2 className="text-3xl font-extrabold mb-6 text-purple-800 flex items-center gap-2">
            {editingEvent ? "✏️ Modifica Evento" : "💾 Nuovo Evento"}
          </h2>

          <label className="block mb-5">
            <span className="text-gray-700 font-bold block mb-2">
              🗓️ Data Evento
            </span>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="border-2 border-gray-200 p-3 rounded-xl w-full focus:ring-purple-500 focus:border-purple-500 transition duration-150 shadow-inner text-lg"
            />
          </label>
		  
		  <label className="block mb-5">
  <span className="text-gray-700 font-bold block mb-2">
    ⏰ Orario Evento (facoltativo)
  </span>
  <input
    type="time"
    value={eventTime}
    onChange={(e) => setEventTime(e.target.value)}
    className="border-2 border-gray-200 p-3 rounded-xl w-full focus:ring-purple-500 focus:border-purple-500 transition duration-150 shadow-inner text-lg"
  />
</label>

          <label className="block mb-5">
            <span className="text-gray-700 font-bold block mb-2">
              🎟️ Nome Evento
            </span>
            <input
              type="text"
              value={eventName}
              placeholder="Es. Golosaria 2025"
              onChange={(e) => setEventName(e.target.value)}
              className="border-2 border-gray-200 p-3 rounded-xl w-full focus:ring-purple-500 focus:border-purple-500 transition duration-150 shadow-inner text-lg"
            />
          </label>

          <label className="block mb-5">
            <span className="text-gray-700 font-bold block mb-2">
              📝 Descrizione evento (facoltativo)
            </span>
            <textarea
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
              className="border-2 border-gray-200 p-3 rounded-xl w-full min-h-[80px] resize-y focus:ring-purple-500 focus:border-purple-500 transition duration-150 shadow-inner text-lg"
            />
          </label>

          <label className="block mb-5">
            <span className="text-gray-700 font-bold block mb-2">
              📍 Indirizzo (facoltativo)
            </span>
            <input
              type="text"
              value={eventAddress}
              onChange={(e) => setEventAddress(e.target.value)}
              placeholder="Es. Via Roma 10, Milano"
              className="border-2 border-gray-200 p-3 rounded-xl w-full focus:ring-purple-500 focus:border-purple-500 transition duration-150 shadow-inner text-lg"
            />
          </label>

          <label className="block mb-8">
            <span className="text-gray-700 font-bold block mb-2">
              📂 Carica Ticket (facoltativo)
            </span>
            <input
              type="file"
			  key={fileInputKey} // ✅ APPLICA LA CHIAVE QUI
              onChange={(e) => setTicketFile(e.target.files[0])}
              className="mt-1 block w-full text-base text-gray-700 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-base file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 cursor-pointer"
            />
          </label>

          <button
            onClick={handleSave}
            className="bg-purple-600 hover:bg-purple-700 text-white w-full py-4 rounded-xl font-extrabold text-xl transition duration-200 shadow-2xl shadow-purple-400/50 transform hover:scale-[1.01]"
          >
            <span className="flex items-center justify-center gap-2">
              {editingEvent ? "✏️ Aggiorna Evento" : "💾 Salva Evento"}
            </span>
          </button>

          {editingEvent && (
            <button
              onClick={() => {
                setEditingEvent(null);
				setEventTime(""); // ⏰ NUOVO
                setEventDate("");
                setEventName("");
                setEventDescription("");
                setEventAddress("");
                setTicketFile(null);
              }}
              className="mt-3 w-full py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-sm"
            >
              ❌ Annulla Modifica
            </button>
          )}
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-2xl lg:col-span-2 border-t-8 border-blue-600/80">
          <h2 className="text-3xl font-extrabold mb-6 text-blue-800 flex items-center gap-2">
            🔍 Ricerca Evento (Drive)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
            <label className="block md:col-span-4 mb-2">
              <span className="text-gray-700 font-bold block mb-2">
                📝 Nome Evento
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border-2 border-gray-200 p-3 rounded-xl w-full focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-inner text-lg"
              />
            </label>
            <label className="block">
              <span className="text-gray-700 font-bold block mb-2">
                🗓️ Da Data
              </span>
              <input
                type="date"
                value={searchDateStart}
                onChange={(e) => setSearchDateStart(e.target.value)}
                className="border-2 border-gray-200 p-3 rounded-xl w-full focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-inner text-lg"
              />
            </label>
            <label className="block">
              <span className="text-gray-700 font-bold block mb-2">
                🗓️ A Data
              </span>
              <input
                type="date"
                value={searchDateEnd}
                onChange={(e) => setSearchDateEnd(e.target.value)}
                className="border-2 border-gray-200 p-3 rounded-xl w-full focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-inner text-lg"
              />
            </label>
            <div className="flex flex-col gap-3">
              <span className="text-transparent font-bold block mb-2">_</span>
              <button
                onClick={() =>
                  fetchEvents(searchTerm, searchDateStart, searchDateEnd)
                }
                className="bg-blue-600 hover:bg-blue-700 text-white w-full py-3 rounded-xl font-bold shadow-lg transition duration-200 text-lg"
              >
                🔍 Cerca
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-transparent font-bold block mb-2">_</span>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSearchDateStart("");
                  setSearchDateEnd("");
                  fetchEvents("", "", "");
                }}
                className="bg-gray-300 text-gray-800 w-full py-3 rounded-xl hover:bg-gray-400 font-bold transition duration-200 text-lg"
              >
                ❌ Resetta
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="bg-white p-8 rounded-2xl shadow-2xl border-t-8 border-teal-600/80">
          <h2 className="text-3xl font-extrabold mb-6 text-teal-700 flex items-center gap-2 border-b pb-4">
            📅 Lista Eventi
          </h2>
          <div className="flex gap-3 mb-6">
            {["all", "past", "future"].map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-6 py-2 rounded-full text-base font-extrabold transition duration-150 ${
                  viewMode === m
                    ? "bg-teal-600 text-white shadow-lg border-2 border-teal-400"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent"
                }`}
              >
                {m === "all"
                  ? "Tutti"
                  : m === "past"
                  ? "Passati 🕰️"
                  : "Futuri ✨"}
              </button>
            ))}
          </div>

          {events.length === 0 ? (
            <p className="text-gray-500 text-xl p-10 border-4 border-dashed border-teal-200 bg-teal-50 rounded-2xl text-center font-medium">
              🎉 Nessun evento trovato.
            </p>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto pr-3 space-y-3">
              {events
                .filter((e) => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const d = new Date(e.eventDate);
                  d.setHours(0, 0, 0, 0);
                  if (viewMode === "past") return d < today;
                  if (viewMode === "future") return d >= today;
                  return true;
                })
                .map((e, i) => {
                  const isFuture =
                    new Date(e.eventDate) >=
                    new Date(new Date().setHours(0, 0, 0, 0));

                  return (
                    <li
                      key={i}
					  // ******************************************************************
          // ✅ CORREZIONE: Usa flex-col su mobile, flex-row da breakpoint "sm"
          // ******************************************************************
                      className={`py-4 px-6 flex flex-col sm:flex-row sm:justify-between sm:items-center rounded-xl transition duration-150 ${
            isFuture
              ? "bg-indigo-50 hover:bg-indigo-100 shadow-md border border-indigo-200"
              : "bg-gray-100 hover:bg-gray-200 border border-gray-300"
          }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-xl font-extrabold text-gray-900 truncate">
                          {e.eventName}
                        </div>
                        {e.eventDescription && (
                          <div className="text-sm text-gray-700 mt-1 line-clamp-2">
                            {e.eventDescription}
                          </div>
                        )}
						{e.eventAddress && (
  <div className="text-sm text-gray-600 mt-1 flex flex-wrap items-center gap-2">
    <span className="font-semibold text-gray-500">
      📍 Indirizzo:
    </span>
    <span className="truncate">{e.eventAddress}</span>
    <a
      // === CORREZIONE URL MAPS ===
      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        e.eventAddress
      )}`}
      // ===========================
      target="_blank"
      rel="noopener noreferrer"
      className="text-indigo-600 hover:text-indigo-800 underline font-semibold"
    >
      Maps
    </a>
  </div>
)}

                      </div>
					  {/* ****************************************************************** */}
          {/* ✅ CORREZIONE: Aggiungi margine superiore su mobile, margine sinistro su sm */}
          {/* ****************************************************************** */}
<div className="flex items-center gap-2 mt-3 sm:mt-0 sm:ml-4 flex-wrap justify-end">                        
						
						<span
  className={`text-lg font-extrabold px-4 py-1 rounded-full whitespace-nowrap shadow-sm ${
    isFuture
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-700 text-white"
  }`}
>
  {e.eventDate || "—"}
  {e.eventTime && ` · ${e.eventTime}`} {/* ⏰ NUOVO */}
</span>

                        
						
						{/* === NUOVO: PULSANTE GOOGLE CALENDAR === */}
                        <a
                            href={buildCalendarUrl(e)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Aggiungi a Google Calendar"
                            className="text-orange-600 hover:text-white bg-orange-200 hover:bg-orange-600 transition duration-300 p-3 rounded-full shadow-lg"
                        >
                            🗓️
                        </a>
                        {/* ======================================= */}
						
						{e.ticketDriveId ? (
                          <a
                            href={`https://drive.google.com/file/d/${e.ticketDriveId}/view`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-white bg-indigo-200 hover:bg-indigo-600 transition duration-300 p-3 rounded-full shadow-lg"
                          >
                            🔗
                          </a>
                        ) : (
                          <span className="text-gray-400 p-3 text-lg">—</span>
                        )}

                        <button
                          onClick={() => {
                            setEventName(e.eventName || "");
                            setEventDate(e.eventDate || "");
							  setEventTime(e.eventTime || ""); // ⏰ NUOVO
                            setEventDescription(e.eventDescription || "");
                            setEventAddress(e.eventAddress || "");
                            setTicketFile(null);
                            setEditingEvent(e);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="ml-2 text-xs px-3 py-1 rounded-full bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-bold"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(e)}
                          className="ml-1 text-xs px-3 py-1 rounded-full bg-red-100 hover:bg-red-200 text-red-700 font-bold"
                        >
                          🗑️
                        </button>
                      </div>
                    </li>
                  );
                })}
            </ul>
          )}
        </div>
      </div>

      {SHOW_LOGS && (
        <div className="mt-10 max-w-full mx-auto bg-gray-900 text-gray-100 p-6 rounded-2xl shadow-inner border border-gray-700">
          <h2 className="text-xl font-bold mb-3 text-yellow-400">
            ☕ Log attività:
          </h2>
          <div className="bg-black/50 p-4 rounded-lg max-h-40 overflow-y-auto text-sm font-mono border border-gray-800 space-y-1">
            {logMessages.map((m, idx) => (
              <div
                key={idx}
                className="border-b border-gray-800 last:border-0 py-1 text-gray-400 truncate"
              >
                {m}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================
// 5. TICKET TRANSPORT MANAGEMENT (AGGIORNATO CON CRUD)
// =========================================================
function TicketTransportManagement({
  log,
  accessToken,
  setAccessToken,
  chooseFolder,
  selectedFolder,
  onViewChange,
}) {
  const [tickets, setTickets] = useState([]);
  const [editingTicket, setEditingTicket] = useState(null); // NUOVO: Stato per la modifica

  // Campi Form
  const [tDate, setTDate] = useState("");
  const [tCost, setTCost] = useState("");
  const [tCompany, setTCompany] = useState("");
  const [tCode, setTCode] = useState("");

  // Campi Facoltativi
  const [tFrom, setTFrom] = useState("");
  const [tTo, setTTo] = useState("");
  const [tDesc, setTDesc] = useState("");

  const [viewMode, setViewMode] = useState("future");
  const FILENAME = "transport_tickets.csv";

  // Helper: evita che le virgole rompano il CSV
  const clean = (txt) => (txt ? txt.replace(/,/g, " ").trim() : "");

  // Pulisce i campi dopo il salvataggio
  const resetForm = () => {
    setTDate("");
    setTCost("");
    setTCompany("");
    setTCode("");
    setTFrom("");
    setTTo("");
    setTDesc("");
    setEditingTicket(null); // Resetta lo stato di modifica
  };

  // --- LOGICA LOGIN ---
  const initTokenClient = () => {
    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        scope: "https://www.googleapis.com/auth/drive.file",
        callback: async (resp) => {
          if (resp?.access_token) {
            localStorage.setItem("drive_access_token", resp.access_token);
            setAccessToken(resp.access_token);
            log("✅ Accesso Google Drive effettuato!", "success");
            await chooseFolder(resp.access_token);
            setTimeout(() => fetchTickets(), 1000);
          } else {
            log("❌ Accesso negato.", "error");
          }
        },
      });
      client.requestAccessToken();
    } catch (error) {
      console.error(error);
      log("❌ Errore autenticazione Google", "error");
    }
  };

  const initClient = () => {
    if (!window.google) {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = initTokenClient;
      document.body.appendChild(script);
    } else {
      initTokenClient();
    }
  };

  // --- Helper: Scrive l'intero array di tickets nel file CSV su Drive ---
  const rewriteCsvAndUpload = async (updatedTickets) => {
    const header = "Date,Cost,Company,Code,From,To,Description";
    // Mappa l'array di oggetti in righe CSV
    const csvRows = updatedTickets
      .map(
        (t) =>
          `${clean(t.date)},${clean(t.cost)},${clean(t.company)},${clean(
            t.code
          )},${clean(t.from)},${clean(t.to)},${clean(t.desc)}`
      )
      .join("\n");

    const contentToUpload = header + "\n" + csvRows;

    // Troviamo l'ID del file CSV esistente per l'update
    const searchRes = await axios.get(
      "https://www.googleapis.com/drive/v3/files",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: {
          q: `'${selectedFolder.id}' in parents and name='${FILENAME}' and trashed=false`,
        },
      }
    );

    let fileId = searchRes.data.files?.[0]?.id;

    if (fileId) {
      // Aggiorna (PATCH) il file esistente
      await axios.patch(
        `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
        contentToUpload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "text/csv",
          },
        }
      );
      log("✅ CSV aggiornato su Drive (modifica/cancellazione).", "success");
    } else {
      // Crea (POST) un nuovo file se non esiste
      const metadata = {
        name: FILENAME,
        mimeType: "text/csv",
        parents: [selectedFolder.id],
      };
      const form = new FormData();
      form.append(
        "metadata",
        new Blob([JSON.stringify(metadata)], { type: "application/json" })
      );
      form.append("file", new Blob([contentToUpload], { type: "text/csv" }));

      await axios.post(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
        form,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      log("✅ File CSV creato su Drive.", "success");
    }
  };

  // --- CARICAMENTO CSV ---
  const fetchTickets = async () => {
    if (!accessToken) {
      log("⚠️ Non connesso: impossibile aggiornare.", "warn");
      return;
    }
    if (!selectedFolder) {
      log("⚠️ Cartella non selezionata.", "warn");
      return;
    }

    log("🔄 Aggiornamento Tickets...");

    try {
      const res = await axios.get("https://www.googleapis.com/drive/v3/files", {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: {
          q: `'${selectedFolder.id}' in parents and name='${FILENAME}' and trashed=false`,
          fields: "files(id, name)",
        },
      });

      if (res.data.files && res.data.files.length > 0) {
        const fileId = res.data.files[0].id;
        const contentRes = await axios.get(
          `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        const rows = contentRes.data.split("\n");
        const parsed = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i].trim();
          if (!row) continue;
          const cols = row.split(",");
          if (cols.length >= 4) {
            // Struttura: Date, Cost, Company, Code, From, To, Desc
            parsed.push({
              date: cols[0],
              cost: cols[1],
              company: cols[2],
              code: cols[3],
              from: cols[4] || "",
              to: cols[5] || "",
              desc: cols[6] || "",
              fileId: fileId,
            });
          }
        }
        parsed.sort((a, b) => new Date(a.date) - new Date(b.date));
        setTickets(parsed);
        log("✅ Ticket caricati dal CSV.", "success");
      } else {
        setTickets([]);
        log("ℹ️ Nessun file ticket trovato (verrà creato al salvataggio).");
      }
    } catch (err) {
      console.error(err);
      log("❌ Errore caricamento ticket", "error");
    }
  };

  // Carica all'avvio solo se abbiamo già tutto
  useEffect(() => {
    if (accessToken && selectedFolder) {
      fetchTickets();
    }
  }, [selectedFolder, accessToken]);

  // --- SALVATAGGIO CSV (AGGIORNATO PER EDITING) ---
  const handleSaveTicket = async () => {
    // Controlli di sicurezza e validazione
    if (!accessToken) {
      alert("Devi fare l'accesso a Google Drive prima!");
      return;
    }
    if (!selectedFolder) {
      alert("Attendi la selezione della cartella Drive...");
      chooseFolder();
      return;
    }
    if (!tDate || !tCost || !tCompany || !tCode) {
      alert("Compila i campi obbligatori: Data, Costo, Compagnia, Codice.");
      return;
    }

    log("💾 Salvataggio in corso...");

    // Crea il nuovo oggetto ticket dai campi del form
    const ticketData = {
      date: clean(tDate),
      cost: clean(tCost),
      company: clean(tCompany),
      code: clean(tCode),
      from: clean(tFrom),
      to: clean(tTo),
      desc: clean(tDesc),
    };

    let updatedTickets = [...tickets];

    if (editingTicket !== null) {
      // MODIFICA: Troviamo l'indice del ticket originale
      const indexToUpdate = updatedTickets.findIndex(
        (t) =>
          t.date === editingTicket.date &&
          t.code === editingTicket.code &&
          t.company === editingTicket.company
      );

      if (indexToUpdate !== -1) {
        updatedTickets[indexToUpdate] = ticketData;
        log("✏️ Ticket modificato in memoria.", "success");
      } else {
        updatedTickets.push(ticketData);
        log("⚠️ Errore modifica, aggiunto come nuovo ticket.", "warn");
      }
    } else {
      // NUOVA CREAZIONE
      updatedTickets.push(ticketData);
      log("➕ Nuovo ticket aggiunto in memoria.", "success");
    }

    try {
      // Sovrascrive l'intero file CSV con la lista aggiornata
      await rewriteCsvAndUpload(updatedTickets);

      resetForm();
    } catch (err) {
      console.error(err);
      log("❌ Errore salvataggio CSV", "error");
    }
  };

  // --- LOAD TICKET FOR EDITING ---
  const handleEditLoad = (ticket) => {
    setTDate(ticket.date);
    setTCost(ticket.cost);
    setTCompany(ticket.company);
    setTCode(ticket.code);
    setTFrom(ticket.from);
    setTTo(ticket.to);
    setTDesc(ticket.desc);
    setEditingTicket(ticket); // Imposta lo stato di modifica
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // --- DELETE TICKET ---
  const handleDeleteTicket = async (ticketToDelete) => {
    if (!accessToken || !selectedFolder) return;

    if (
      !window.confirm(
        `Vuoi davvero eliminare il ticket per ${ticketToDelete.company} il ${ticketToDelete.date}?`
      )
    )
      return;
    log("🗑️ Eliminazione ticket...");

    try {
      // Filtra l'array in memoria, rimuovendo il ticket
      const updatedTickets = tickets.filter((t) => t !== ticketToDelete);

      // Sovrascrive l'intero file CSV su Drive con la lista aggiornata
      await rewriteCsvAndUpload(updatedTickets);
      setTickets(updatedTickets); // Aggiorna lo stato localmente
      log("✅ Ticket eliminato con successo.", "success");
    } catch (err) {
      console.error(err);
      log("❌ Errore eliminazione ticket", "error");
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filteredTickets = tickets.filter((t) => {
    const d = new Date(t.date);
    d.setHours(0, 0, 0, 0);
    if (viewMode === "past") return d < today;
    if (viewMode === "future") return d >= today;
    return true;
  });

  return (
    <div className="p-4 md:p-10 bg-gray-50 min-h-screen font-sans">
      {/* HEADER */}
      <header className="flex justify-between items-center mb-10 border-b pb-4">
        <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 flex items-center gap-3">
          <span className="text-blue-600">🚆</span> New Ticket Transport
        </h1>
        <button
          onClick={() => onViewChange("home")}
          className="bg-gray-700 text-white px-5 py-2 rounded-full font-semibold hover:bg-gray-800 transition duration-150 shadow-lg flex items-center gap-2"
        >
          <span className="text-xl leading-none">🏠</span> Home
        </button>
      </header>

      {/* --- LOGIN BOX (Invariato dall'ultima correzione) --- */}
      <div className="mb-10 p-6 bg-white rounded-xl shadow-2xl border-l-8 border-blue-500/70">
        <h2 className="text-2xl font-bold mb-5 text-blue-700 flex items-center gap-2">
          🔑 Accesso e Cartella Drive
        </h2>

        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={initClient}
            className={
              "px-6 py-3 rounded-xl font-bold transition duration-200 shadow-lg text-lg flex items-center gap-2 " +
              (!accessToken
                ? "bg-green-600 hover:bg-green-700 text-white"
                : !selectedFolder
                ? "bg-amber-500 hover:bg-amber-600 text-white"
                : "bg-gray-500 hover:bg-gray-600 text-white")
            }
          >
            <span className="text-xl">
              {!accessToken ? "🔐" : selectedFolder ? "✅" : "🟡"}
            </span>
            {!accessToken
              ? "Accedi a Google Drive"
              : selectedFolder
              ? "Connesso a Google Drive"
              : "Riprova Connessione"}
          </button>

          {accessToken && selectedFolder && (
            <span className="text-gray-800 text-lg font-semibold bg-indigo-50 p-3 rounded-xl border border-indigo-300 flex items-center gap-2">
              <span className="text-indigo-600 text-xl">✅</span>
              Cartella: <b className="text-indigo-800">{selectedFolder.name}</b>
            </span>
          )}

          <button
            onClick={() => fetchTickets()}
            className="mt-6 w-full bg-blue-500 text-white px-4 py-3 rounded-xl font-bold text-lg hover:bg-blue-600 transition duration-150 shadow-md"
          >
            🔄 Aggiorna Lista Ticket
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* --- FORM (AGGIORNATO PER EDITING) --- */}
        <div className="bg-white p-8 rounded-2xl shadow-2xl border-t-8 border-blue-600/80 xl:col-span-1 h-fit">
          <h2 className="text-3xl font-extrabold mb-6 text-blue-800 flex items-center gap-2">
            {editingTicket ? "✏️ Modifica Ticket" : "💾 Nuovo Ticket"}
          </h2>

          {/* Campi Form */}
          <label className="block mb-4">
            <span className="text-gray-700 font-bold block mb-1">
              🗓️ Data Ticket *
            </span>
            <input
              type="date"
              value={tDate}
              onChange={(e) => setTDate(e.target.value)}
              className="border-2 border-gray-200 p-2 rounded-lg w-full outline-none focus:border-blue-500"
            />
          </label>
          <label className="block mb-4">
            <span className="text-gray-700 font-bold block mb-1">
              🎟️ Costo Ticket *
            </span>
            <input
              type="text"
              placeholder="Es. 45.50"
              value={tCost}
              onChange={(e) => setTCost(e.target.value)}
              className="border-2 border-gray-200 p-2 rounded-lg w-full outline-none focus:border-blue-500"
            />
          </label>
          <label className="block mb-4">
            <span className="text-gray-700 font-bold block mb-1">
              🏢 Compagnia *
            </span>
            <input
              type="text"
              placeholder="Es. Trenitalia / Ryanair"
              value={tCompany}
              onChange={(e) => setTCompany(e.target.value)}
              className="border-2 border-gray-200 p-2 rounded-lg w-full outline-none focus:border-blue-500"
            />
          </label>
          <label className="block mb-4">
            <span className="text-gray-700 font-bold block mb-1">
              🔢 Your Travel Code *
            </span>
            <input
              type="text"
              placeholder="Es. PNR: XYZ123"
              value={tCode}
              onChange={(e) => setTCode(e.target.value)}
              className="border-2 border-gray-200 p-2 rounded-lg w-full outline-none focus:border-blue-500"
            />
          </label>
          <div className="flex gap-2 mb-4">
            <label className="w-1/2">
              <span className="text-gray-600 font-semibold text-sm block mb-1">
                Da (Opz.)
              </span>
              <input
                type="text"
                value={tFrom}
                onChange={(e) => setTFrom(e.target.value)}
                className="border p-2 rounded w-full text-sm"
              />
            </label>
            <label className="w-1/2">
              <span className="text-gray-600 font-semibold text-sm block mb-1">
                A (Opz.)
              </span>
              <input
                type="text"
                value={tTo}
                onChange={(e) => setTTo(e.target.value)}
                className="border p-2 rounded w-full text-sm"
              />
            </label>
          </div>
          <label className="block mb-6">
            <span className="text-gray-600 font-semibold text-sm block mb-1">
              📝 Descrizione (Orario e Info)
            </span>
            <textarea
              value={tDesc}
              onChange={(e) => setTDesc(e.target.value)}
              className="border p-2 rounded w-full h-20 text-sm"
            ></textarea>
          </label>

          <button
            onClick={handleSaveTicket}
            className="bg-blue-600 hover:bg-blue-700 text-white w-full py-3 rounded-xl font-extrabold text-lg shadow-lg transform hover:scale-[1.02] transition"
          >
            {editingTicket ? "✏️ Aggiorna Ticket" : "💾 Salva nel CSV"}
          </button>

          {editingTicket && (
            <button
              onClick={resetForm}
              className="mt-3 w-full py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-sm"
            >
              ❌ Annulla Modifica
            </button>
          )}
        </div>

        {/* --- LISTA TABELLARE (AGGIORNATO CON AZIONI) --- */}
        <div className="bg-white p-8 rounded-2xl shadow-2xl border-t-8 border-teal-600/80 xl:col-span-2">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 border-b pb-4 gap-4">
            <h2 className="text-3xl font-extrabold text-teal-700">
              📅 Lista Ticket
            </h2>

            <div className="flex bg-gray-100 rounded-full p-1">
              {["all", "past", "future"].map((m) => (
                <button
                  key={m}
                  onClick={() => setViewMode(m)}
                  className={`px-4 py-1 rounded-full text-sm font-bold transition ${
                    viewMode === m
                      ? "bg-teal-600 text-white shadow"
                      : "text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {m === "all"
                    ? "Tutti"
                    : m === "past"
                    ? "Passati 🕰️"
                    : "Futuri ✨"}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-teal-50 text-teal-800 uppercase text-xs tracking-wider">
                  <th className="p-3">Data</th>
                  <th className="p-3">Compagnia</th>
                  <th className="p-3">Da ➝ A</th>
                  <th className="p-3">Codice</th>
                  <th className="p-3">Costo</th>
                  <th className="p-3">Info</th>
                  <th className="p-3 rounded-tr-lg">Azioni</th>
                </tr>
              </thead>
              <tbody className="text-gray-700 text-sm">
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="p-6 text-center text-gray-500 italic"
                    >
                      Nessun ticket trovato o non connesso.
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((t, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-gray-100 hover:bg-gray-50 transition"
                    >
                      <td className="p-3 font-bold whitespace-nowrap">
                        {t.date}
                      </td>
                      <td className="p-3 font-semibold text-blue-600">
                        {t.company}
                      </td>
                      <td className="p-3">
                        {t.from || t.to ? (
                          <span>
                            {t.from} ➝ {t.to}
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="p-3 font-mono bg-gray-100 rounded px-2 py-1 text-xs select-all">
                        {t.code}
                      </td>
                      <td className="p-3 font-bold text-green-600">
                        {t.cost}
                      </td>
                      <td
                        className="p-3 text-xs text-gray-500 max-w-[150px] truncate"
                        title={t.desc}
                      >
                        {t.desc || "—"}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditLoad(t)}
                            className="text-xs px-3 py-1 rounded-full bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-bold"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteTicket(t)}
                            className="text-xs px-3 py-1 rounded-full bg-red-100 hover:bg-red-200 text-red-700 font-bold"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================
// 6. APP COMPONENT (LOGICA EVENTI -> CSV)
// =========================================================
export default function App() {
  const [view, setView] = useState("home");
  const [accessToken, setAccessToken] = useState("");
  const [selectedFolder, setSelectedFolder] = useState(null);

  // State per EventManagement
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState(""); // ⏰ NUOVO
  const [eventName, setEventName] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventAddress, setEventAddress] = useState("");
  const [ticketFile, setTicketFile] = useState(null);
  const [logMessages, setLogMessages] = useState([]);
  const [events, setEvents] = useState([]);
  const [viewMode, setViewMode] = useState("future");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchDateStart, setSearchDateStart] = useState("");
  const [searchDateEnd, setSearchDateEnd] = useState("");
  const [editingEvent, setEditingEvent] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const log = (msg, type = "info") => {
    const now = new Date().toLocaleTimeString("it-IT", { hour12: false });
    const icon =
      type === "error"
        ? "❌"
        : type === "success"
        ? "✅"
        : type === "warn"
        ? "⚠️"
        : "🕓";
    setLogMessages((prev) => [`[${now}] ${icon} ${msg}`, ...prev.slice(0, 49)]);
  };

  useEffect(() => {
    const stored = localStorage.getItem("drive_access_token");
    if (stored) {
      setAccessToken(stored);
      log(
        "🔑 Token Drive caricato da memoria locale. Usa 'Accedi a Google Drive' o 'Aggiorna Lista' per verificare.",
        "warn"
      );
    } else {
      log("⚠️ Nessun token Drive trovato. Effettua l'accesso.", "warn");
    }
  }, []);

  const sanitizeFilename = (name) =>
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[<>:\"/|?*\u0000-\u001F]/g, " ")
      .replace(/[()\[\]]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  // ------------- CARTELLA DRIVE -------------
  const chooseFolder = async (tokenOverride) => {
    const token = tokenOverride || accessToken;
    if (!token) {
      log("⚠️ Accedi a Drive prima!", "warn");
      alert("Accedi a Drive prima!");
      return;
    }
    const TARGET = "uploadTicket";
    log(`📁 Ricerca cartella '${TARGET}'...`);
    try {
      const res = await axios.get("https://www.googleapis.com/drive/v3/files", {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          q: `mimeType='application/vnd.google-apps.folder' and name='${TARGET}' and trashed=false`,
          fields: "files(id, name)",
          pageSize: 1,
        },
      });
      let folder = res.data.files?.[0];
      if (!folder) {
        log(`⚠️ Cartella non trovata. Creazione...`, "warn");
        const createRes = await axios.post(
          "https://www.googleapis.com/drive/v3/files",
          { name: TARGET, mimeType: "application/vnd.google-apps.folder" },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        folder = createRes.data;
        log(`✅ Cartella creata! ID: ${folder.id}`, "success");
      }
      setSelectedFolder(folder);
      log(`📁 Cartella selezionata: ${folder.name}`);
    } catch (error) {
      console.error(error);
      log("❌ Errore selezione/creazione cartella", "error");
    }
  };

  // ------------- SALVA / AGGIORNA EVENTO (CSV) -------------
  const handleSave = async () => {
    if (!eventDate || !eventName) {
      log("⚠️ Inserisci data e nome", "warn");
      alert("Inserisci data e nome");
      return;
    }
    if (!selectedFolder) {
      log("⚠️ Seleziona una cartella Drive", "warn");
      alert("Seleziona una cartella Drive");
      return;
    }
    if (!accessToken) {
      log("⚠️ Devi essere connesso a Google Drive", "warn");
      alert("Accedi a Google Drive prima di salvare");
      return;
    }

    const isEditing = !!editingEvent;
    log(isEditing ? "✏️ Aggiornamento evento..." : "🚀 Nuovo evento...", "info");

    try {
      // 1) Leggi l’eventuale CSV esistente
      let eventsArray = [];
      let csvFileId = null;

      const searchRes = await axios.get(
        "https://www.googleapis.com/drive/v3/files",
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          params: {
            q: `'${selectedFolder.id}' in parents and name='${EVENTS_CSV}' and trashed=false`,
            fields: "files(id, name)",
          },
        }
      );

      if (searchRes.data.files?.length) {
        csvFileId = searchRes.data.files[0].id;
        const csvContentRes = await axios.get(
          `https://www.googleapis.com/drive/v3/files/${csvFileId}?alt=media`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        eventsArray = parseEventsCsv(csvContentRes.data);
      }

      // 2) determina id evento
      const eventId = isEditing ? editingEvent.id : Date.now().toString();

      // 3) se c'è un ticket, caricalo e rinominalo in base a id_ticket e nome
      let ticketDriveId = isEditing ? editingEvent.ticketDriveId : "";
      let ticketFilename = isEditing ? editingEvent.ticketFilename : "";

      if (ticketFile) {
        // === CORREZIONE: Elimina il vecchio ticket se stiamo modificando e ne carichiamo uno nuovo ===
        if (isEditing && editingEvent.ticketDriveId) {
          try {
            await axios.delete(
              `https://www.googleapis.com/drive/v3/files/${editingEvent.ticketDriveId}`,
              { headers: { Authorization: `Bearer ${accessToken}` } }
            );
            log("🗑️ Vecchio ticket rimosso da Drive.", "success");
          } catch (e) {
            log("⚠️ Impossibile eliminare vecchio file ticket.", "warn");
          }
        }
        // =========================================================================================
        
        // costruisci nome tipo: <id>_<nome_sanitizzato>.<ext>
        const originalName = ticketFile.name;
        const dotIdx = originalName.lastIndexOf(".");
        const ext = dotIdx !== -1 ? originalName.slice(dotIdx) : "";
        const baseSanitized = sanitizeFilename(eventName + "_" + eventDate);
        const finalName = `${eventId}_${baseSanitized}${ext}`;

        const fileMeta = {
          name: finalName,
          parents: [selectedFolder.id],
        };

        const fileForm = new FormData();
        fileForm.append(
          "metadata",
          new Blob([JSON.stringify(fileMeta)], { type: "application/json" })
        );
        fileForm.append("file", ticketFile);

        const fileRes = await axios.post(
          "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
          fileForm,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        ticketDriveId = fileRes.data.id;
        ticketFilename = finalName;
        log("✅ Ticket caricato su Drive!", "success");
      }

      // 4) aggiorna l’array eventi
      const newEvent = {
        id: eventId,
        eventDate,
		eventTime,        // ⏰ NUOVO
        eventName,
        eventDescription,
        eventAddress,
        ticketDriveId,
        ticketFilename,
      };

      // Questa logica assicura che in caso di modifica (isEditing = true),
      // l'evento esistente venga SOSTITUITO e non duplicato.
      if (isEditing) {
        eventsArray = eventsArray.map((ev) =>
          ev.id === eventId ? newEvent : ev
        );
      } else {
        eventsArray.push(newEvent);
      }

      const newCsvContent = buildEventsCsv(eventsArray);

      // 5) scrivi/patcha il CSV su Drive
      if (csvFileId) {
        await axios.patch(
          `https://www.googleapis.com/upload/drive/v3/files/${csvFileId}?uploadType=media`,
          newCsvContent,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "text/csv",
            },
          }
        );
        log("✅ CSV eventi aggiornato.", "success");
      } else {
        const metadata = {
          name: EVENTS_CSV,
          mimeType: "text/csv",
          parents: [selectedFolder.id],
        };
        const form = new FormData();
        form.append(
          "metadata",
          new Blob([JSON.stringify(metadata)], { type: "application/json" })
        );
        form.append("file", new Blob([newCsvContent], { type: "text/csv" }));

        await axios.post(
          "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
          form,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        log("✅ CSV eventi creato su Drive.", "success");
      }

      // reset form
      setEventDate("");
	  setEventTime(""); // ⏰ NUOVO
      setEventName("");
      setEventDescription("");
      setEventAddress("");
      setTicketFile(null);
      setEditingEvent(null);
// ✅ FIX: Aggiorna la chiave per forzare il reset visivo dell'input type="file"
      setFileInputKey(prev => prev + 1);
	  
      // aggiorna lista in UI
      setEvents(eventsArray);
    } catch (error) {
      console.error(error);
      log("❌ Errore salvataggio evento", "error");
    }
  };

  // ------------- FETCH EVENTI (CSV) -------------
  const fetchEvents = async (
    term = "",
    start = "",
    end = "",
    tokenOverride
  ) => {
    const token = tokenOverride || accessToken;
    if (!token) return;
    if (!selectedFolder) {
      log("⚠️ Cartella non selezionata", "warn");
      return;
    }

    log("🔄 Lettura eventi da CSV...");
    try {
      const searchRes = await axios.get(
        "https://www.googleapis.com/drive/v3/files",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            q: `'${selectedFolder.id}' in parents and name='${EVENTS_CSV}' and trashed=false`,
            fields: "files(id, name)",
          },
        }
      );

      if (!searchRes.data.files?.length) {
        setEvents([]);
        log("ℹ️ Nessun CSV eventi trovato.", "warn");
        return;
      }

      const csvFileId = searchRes.data.files[0].id;
      const csvContentRes = await axios.get(
        `https://www.googleapis.com/drive/v3/files/${csvFileId}?alt=media`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      let eventsArray = parseEventsCsv(csvContentRes.data);

      // filtri
      if (term) {
        const lower = term.toLowerCase();
        eventsArray = eventsArray.filter((e) =>
          (e.eventName || "").toLowerCase().includes(lower)
        );
      }
      if (start) {
        eventsArray = eventsArray.filter((e) => e.eventDate >= start);
      }
      if (end) {
        eventsArray = eventsArray.filter((e) => e.eventDate <= end);
      }

      eventsArray.sort(
        (a, b) => new Date(a.eventDate) - new Date(b.eventDate)
      );

      setEvents(eventsArray);
      log(`✅ Trovati ${eventsArray.length} eventi.`, "success");
    } catch (error) {
      console.error(error);
      log("❌ Errore lettura eventi CSV", "error");
    }
  };

  // ------------- DELETE EVENTO (CSV + ticket) -------------
  const handleDelete = async (evt) => {
    if (!window.confirm(`Vuoi davvero eliminare "${evt.eventName}"?`)) return;
    if (!accessToken) return;
    if (!selectedFolder) return;

    try {
      // 1) leggi CSV
      const searchRes = await axios.get(
        "https://www.googleapis.com/drive/v3/files",
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          params: {
            q: `'${selectedFolder.id}' in parents and name='${EVENTS_CSV}' and trashed=false`,
            fields: "files(id, name)",
          },
        }
      );

      if (!searchRes.data.files?.length) {
        log("⚠️ CSV eventi non trovato.", "warn");
        return;
      }

      const csvFileId = searchRes.data.files[0].id;
      const csvContentRes = await axios.get(
        `https://www.googleapis.com/drive/v3/files/${csvFileId}?alt=media`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      let eventsArray = parseEventsCsv(csvContentRes.data);

      // 2) rimuovi evento
      eventsArray = eventsArray.filter((x) => x.id !== evt.id);

      // 3) riscrivi CSV
      const newCsv = buildEventsCsv(eventsArray);
      await axios.patch(
        `https://www.googleapis.com/upload/drive/v3/files/${csvFileId}?uploadType=media`,
        newCsv,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "text/csv",
          },
        }
      );
      log("🗑️ Evento rimosso dal CSV.", "success");

      // 4) elimina anche il ticket da Drive (se esiste)
      if (evt.ticketDriveId) {
        try {
          await axios.delete(
            `https://www.googleapis.com/drive/v3/files/${evt.ticketDriveId}`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );
          log("🗑️ Ticket file eliminato.", "success");
        } catch (e) {
          log("⚠️ Impossibile eliminare file ticket (forse già rimosso).");
        }
      }

      setEvents(eventsArray);
    } catch (error) {
      console.error(error);
      log("❌ Errore eliminazione", "error");
    }
  };

  return (
    <>
      {view === "home" && <Home onViewChange={setView} />}
      {view === "gemini" && <GeminiSearchPage onViewChange={setView} />}
      {view === "trip-planner" && <TripPlannerPage onViewChange={setView} />}
      {view === "events" && (
        <EventManagement
          log={log}
          accessToken={accessToken}
          setAccessToken={setAccessToken}
          logMessages={logMessages}
          selectedFolder={selectedFolder}
          setSelectedFolder={setSelectedFolder}
          eventDate={eventDate}
          setEventDate={setEventDate}
		  eventTime={eventTime}              // ⏰ NUOVO
		  setEventTime={setEventTime}        // ⏰ NUOVO
          eventName={eventName}
          setEventName={setEventName}
          eventDescription={eventDescription}
          setEventDescription={setEventDescription}
          eventAddress={eventAddress}
          setEventAddress={setEventAddress}
          ticketFile={ticketFile}
          setTicketFile={setTicketFile}
          events={events}
          viewMode={viewMode}
          setViewMode={setViewMode}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchDateStart={searchDateStart}
          setSearchDateStart={setSearchDateStart}
          searchDateEnd={searchDateEnd}
          setSearchDateEnd={setSearchDateEnd}
          chooseFolder={chooseFolder}
          handleSave={handleSave}
          editingEvent={editingEvent}
          setEditingEvent={setEditingEvent}
          handleDelete={handleDelete}
          fetchEvents={fetchEvents}
          onViewChange={setView}
		  fileInputKey={fileInputKey} // ✅ NUOVO PROP
        />
      )}
      {view === "ticket-transport" && (
        <TicketTransportManagement
          log={log}
          accessToken={accessToken}
          selectedFolder={selectedFolder}
          onViewChange={setView}
          setAccessToken={setAccessToken}
          chooseFolder={chooseFolder}
        />
      )}
    </>
  );
}