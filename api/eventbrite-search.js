// api/eventbrite-search.js
export default async function handler(req, res) {
  try {
    const q = req.query.q;
    if (!q) {
      return res.status(400).json({ error: "Missing query parameter 'q'." });
    }

    const token = process.env.EVENTBRITE_TOKEN;
    if (!token) {
      return res.status(500).json({ error: "Eventbrite token not configured." });
    }

    const url = `https://www.eventbriteapi.com/v3/events/search/?q=${encodeURIComponent(
      q
    )}&expand=venue,logo,organizer&location.address=italy&sort_by=date`;

    const r = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!r.ok) {
      const text = await r.text();
      return res.status(r.status).send(text);
    }

    const data = await r.json();

    const events = (data.events || []).map((ev) => ({
      id: ev.id,
      name: ev.name?.text || "",
      description: ev.description?.text || "",
      start: ev.start?.local || ev.start?.utc || null,
      end: ev.end?.local || ev.end?.utc || null,
      url: ev.url || null,
      venue: ev.venue
        ? {
            id: ev.venue.id,
            name: ev.venue.name,
            address: ev.venue?.address?.localized_address_display || null,
          }
        : null,
      logo: ev.logo?.url || null,
      organizer: ev.organizer?.name || null,
    }));

    res.status(200).json({ events });
  } catch (err) {
    console.error("Eventbrite proxy error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}
