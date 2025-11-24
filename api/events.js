import { google } from "googleapis";

const FOLDER_ID = "1J2KlTvnsCjRrRmwBv492flj_75Ce1RTm";
const credentials = JSON.parse(process.env.GDRIVE_SERVICE_JSON);

export default async function handler(req, res) {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
    });
    const drive = google.drive({ version: "v3", auth });

    // elenca i file .json nella cartella
    const files = await drive.files.list({
      q: `'${FOLDER_ID}' in parents and name contains '_meta.json'`,
      fields: "files(id, name, webViewLink)",
    });

    const events = [];
    for (const f of files.data.files) {
      const content = await drive.files.get({
        fileId: f.id,
        alt: "media",
      });
      events.push(JSON.parse(content.data));
    }

    res.status(200).json(events);
  } catch (err) {
    console.error("Errore lettura eventi:", err);
    res.status(500).json({ error: "Errore recupero eventi" });
  }
}
