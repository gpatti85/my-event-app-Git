import express from "express";
import multer from "multer";
import cors from "cors";
import { google } from "googleapis";
import dotenv from "dotenv";
import { Readable } from "stream";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer();

let oAuth2Client;

app.get("/api/auth", (req, res) => {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  const authUrl = client.generateAuthUrl({
    access_type: "offline",
    scope: ["https://www.googleapis.com/auth/drive.file"],
  });
  res.redirect(authUrl);
});

app.get("/oauth2callback", async (req, res) => {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  const { code } = req.query;
  const { tokens } = await client.getToken(code);
  oAuth2Client = client;
  oAuth2Client.setCredentials(tokens);
  res.send("✅ Autenticazione completata! Puoi tornare all'app.");
});

app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    console.log("📥 Richiesta upload ricevuta");
    console.log("🧾 Body ricevuto:", req.body);

    const { accessToken } = req.body;
    if (!accessToken) {
      console.log("⚠️ Nessun access token fornito");
      return res.status(401).json({ error: "Access token mancante" });
    }

    // Configura autenticazione Google
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    const drive = google.drive({ version: "v3", auth });

    // Verifica file
    if (!req.file) {
      console.log("⚠️ Nessun file ricevuto");
      return res.status(400).json({ error: "Nessun file caricato" });
    }

    // Prepara file per upload
    const fileMetadata = { name: req.file.originalname };
    const bufferStream = Readable.from(req.file.buffer);

    console.log("📤 Caricamento su Google Drive in corso...");
    const driveResponse = await drive.files.create({
      requestBody: fileMetadata,
      media: { mimeType: req.file.mimetype, body: bufferStream },
      fields: "id, webViewLink",
    });

    console.log("✅ File caricato su Drive:", driveResponse.data.webViewLink);
    return res.json({ webViewLink: driveResponse.data.webViewLink });
  } catch (err) {
    console.error("❌ Errore durante upload:", err.message || err);
    return res.status(500).json({
      error: "Errore durante upload su Drive",
      details: err.message,
    });
  }
});


const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`✅ Server API attivo su http://localhost:${PORT}`)
);

// 👉 NON METTERE app.listen() QUI
export default app;
