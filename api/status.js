export default async function handler(req, res) {
  // In futuro potrai leggere da cookie/sessione
  res.json({ authenticated: true });
}