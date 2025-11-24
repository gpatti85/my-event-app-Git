import express from "express";
import multer from "multer";
import cors from "cors";
import { google } from "googleapis";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

app.post("/api/upload", upload.single("file"), async (req, res) => {
  console.log("📥 [Upload API] Richiesta ricevuta");

  try {
    const { eventName, eventDate, accessToken } = req.body;
    const file = req.file;

    if (!accessToken) {
      console.log("❌ accessToken mancante");
      return res.status(401).json({ error: "Token Google mancante" });
    }

    console.log("🔑 Connessione a Google Drive...");
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });

    const drive = google.drive({ version: "v3", auth });

    // 🔍 Cerca o crea cartella "EventTickets"
    console.log("📁 Controllo cartella EventTickets...");
    const folders = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.folder' and name='EventTickets' and trashed=false",
      fields: "files(id, name)",
    });

    let folderId;
    if (folders.data.files.length > 0) {
      folderId = folders.data.files[0].id;
      console.log("📂 Cartella trovata:", folderId);
    } else {
      console.log("🆕 Creo cartella EventTickets...");
      const created = await drive.files.create({
        requestBody: {
          name: "EventTickets",
          mimeType: "application/vnd.google-apps.folder",
        },
        fields: "id",
      });
      folderId = created.data.id;
      console.log("✅ Cartella creata:", folderId);
    }

    // ⬆️ Carica file (facoltativo)
    let fileUrl = null;
    if (file) {
      console.log("📤 Caricamento file su Drive...");
      const uploadResponse = await drive.files.create({
        requestBody: {
          name: `${eventName}_${eventDate}_${file.originalname}`,
          parents: [folderId],
        },
        media: {
          mimeType: file.mimetype,
          body: fs.createReadStream(file.path),
        },
        fields: "id, webViewLink",
      });
      fileUrl = uploadResponse.data.webViewLink;
      console.log("✅ File caricato:", fileUrl);
    }

    // 🧾 Crea file metadata JSON
    const metadata = JSON.stringify(
      { eventName, eventDate, fileUrl, createdAt: new Date().toISOString() },
      null,
      2
    );

    await drive.files.create({
      requestBody: {
        name: `${eventName}_${eventDate}_meta.json`,
        parents: [folderId],
        mimeType: "application/json",
      },
      media: {
        mimeType: "application/json",
        body: metadata,
      },
    });

    console.log("✅ Evento salvato correttamente su Google Drive");
    return res.json({ success: true, fileUrl });
  } catch (error) {
    console.error("❌ Errore upload:", error.message);
    return res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`✅ Server API attivo su http://localhost:${PORT}`)
);
