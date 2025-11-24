import { google } from "googleapis";

export default function handler(req, res) {
  const client_id = process.env.GDRIVE_CLIENT_ID;
  const redirect_uri = "http://localhost:5173";
  const scope = "https://www.googleapis.com/auth/drive.file";

  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${client_id}&redirect_uri=${redirect_uri}&response_type=token&scope=${scope}&include_granted_scopes=true`;

  res.redirect(url);
}
