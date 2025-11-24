import { google } from "googleapis";
import multer from "multer";
import { Readable } from "stream";

// Multer in memoria (niente salvataggio su disco)
const upload = multer({ storage: multer.memoryStorage() });

// Disattiva il bodyParser di Next/Vercel per permettere multipart/form-data
export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Metodo non consentito" });
  }

  // Parsing del form con multer
  await new Promise((resolve, reject) =>
    upload.single("file")(req, res, (err) => (err ? reject(err) : resolve()))
  );

  try {
    console.log("📥 Richiesta upload ricevuta");

    const { accessToken, eventName, eventDate, folderId } = req.body;

    if (!accessToken) {
      return res.status(401).json({ error: "Token Google Drive mancante" });
    }
    if (!folderId) {
      return res.status(400).json({ error: "ID cartella non specificato" });
    }
    if (!eventName || !eventDate) {
      return res.status(400).json({ error: "Nome evento o data mancanti" });
    }

    // Autenticazione con token utente
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    const drive = google.drive({ version: "v3", auth });

    // Se c’è un file allegato → upload su Drive
    if (req.file) {
      console.log(`📤 Upload file: ${req.file.originalname}`);

      const bufferStream = Readable.from(req.file.buffer);

      const driveResponse = await drive.files.create({
        requestBody: {
          name: `${eventName}_${eventDate}_${req.file.originalname}`,
          parents: [folderId],
        },
        media: {
          mimeType: req.file.mimetype,
          body: bufferStream,
        },
        fields: "id, name, webViewLink",
      });

      console.log("✅ File caricato su Drive:", driveResponse.data.name);

      return res.json({
        success: true,
        message: "File caricato con successo",
        fileUrl: driveResponse.data.webViewLink,
      });
    }

    // Se non c’è file, crea un metadato JSON con le info evento
    const metadata = {
      eventName,
      eventDate,
      timestamp: new Date().toISOString(),
    };

    const fileMetadata = {
      name: `${eventName}_${eventDate}_meta.json`,
      parents: [folderId],
    };

    const media = {
      mimeType: "application/json",
      body: Readable.from(JSON.stringify(metadata, null, 2)),
    };

    const metaResponse = await drive.files.create({
      requestBody: fileMetadata,
      media,
      fields: "id, name, webViewLink",
    });

    console.log("📝 Meta file creato:", metaResponse.data.name);

    return res.json({
      success: true,
      message: "Evento salvato senza file (solo metadati)",
      fileUrl: metaResponse.data.webViewLink,
    });
  } catch (err) {
    console.error("❌ Errore durante upload:", err.message);
    return res.status(500).json({
      error: "Errore durante upload su Google Drive",
      details: err.message,
    });
  }
}
