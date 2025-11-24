import express from "express";
import multer from "multer";
import cors from "cors";
import { google } from "googleapis";
import { Readable } from "stream";

const app = express();
const upload = multer();
app.use(cors());
app.use(express.json());

// 📤 Upload file su Google Drive
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    const { accessToken, eventName, eventDate } = req.body;
    if (!accessToken)
      return res.status(401).json({ error: "Access token mancante" });

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    const drive = google.drive({ version: "v3", auth });

    const fileMetadata = { name: `${eventName}_${eventDate}.pdf` };
    const bufferStream = req.file
      ? Readable.from(req.file.buffer)
      : Readable.from([]);

    const media = req.file
      ? { mimeType: req.file.mimetype, body: bufferStream }
      : null;

    const driveResponse = await drive.files.create({
      requestBody: fileMetadata,
      media,
      fields: "id, webViewLink",
    });

    res.json({ webViewLink: driveResponse.data.webViewLink });
  } catch (err) {
    console.error("Errore upload:", err.message);
    res.status(500).json({ error: "Errore durante upload su Drive" });
  }
});

// 📦 Legge lista file da Drive
app.post("/api/events", async (req, res) => {
  try {
    const { accessToken } = req.body;
    if (!accessToken)
      return res.status(401).json({ error: "Access token mancante" });

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    const drive = google.drive({ version: "v3", auth });

    const list = await drive.files.list({
      q: "mimeType contains 'application/pdf'",
      fields: "files(id, name, webViewLink, createdTime)",
      pageSize: 50,
    });

    const events = list.data.files.map((f) => ({
      eventName: f.name.replace(/_\d{4}-\d{2}-\d{2}\.pdf$/, ""),
      eventDate:
        f.name.match(/(\d{4}-\d{2}-\d{2})/)?.[1] || f.createdTime.split("T")[0],
      fileUrl: f.webViewLink,
    }));

    res.json(events);
  } catch (err) {
    console.error("Errore lista eventi:", err.message);
    res.status(500).json({ error: "Errore durante la lettura eventi" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server attivo su http://localhost:${PORT}`));
