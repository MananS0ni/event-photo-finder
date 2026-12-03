import SAMPLE from "./sample-faces.json" with { type: "json" };

// Pure studio/event logic. No I/O, so it is easy to test (events.test.mjs).

export const MATCH = 0.55; // face distance; tuned on the sample set: same person ≤0.52, other people ≥0.59
export const LIMITS = { events: 12, photos: 80, faces: 60, image: 3_000_000, logo: 300_000 };

export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const newId = () => Math.random().toString(36).slice(2, 10);
export const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "event";

export function seed() {
  const photos = Object.entries(SAMPLE).map(([f, p]) => ({ id: f.slice(0, -4), src: `/sample/${f}`, ...p }));
  // Indian weddings get one gallery per function, so the same shoot also fills the Haldi and pre-wedding galleries.
  const pick = (ids) => photos.filter((p) => ids.includes(+p.id.slice(-2)));
  return {
    _id: "golden-hour",
    date: today(),
    name: "Golden Hour Studio",
    city: "Ahmedabad",
    logo: null,
    events: [{
      id: "sample", slug: "riya-kabir", name: "Riya & Kabir's Wedding", date: "2026-11-22", sample: true,
      cover: "/sample/12153955.jpg", createdAt: Date.now(), searches: 37, found: 33, photos,
    }, {
      id: "haldi", slug: "riya-kabir-haldi", name: "Riya & Kabir · Haldi", date: "2026-11-20", sample: true,
      cover: "/sample/12153938.jpg", createdAt: Date.now(), searches: 24, found: 21, photos: pick([32, 36, 38, 42, 43, 46, 47, 48, 54, 58, 62, 65, 68, 69]),
    }, {
      id: "prewed", slug: "riya-kabir-pre-wedding", name: "Riya & Kabir · Pre-wedding", date: "2026-10-30", sample: true,
      cover: "/sample/12153930.jpg", createdAt: Date.now(), searches: 9, found: 9, photos: pick([29, 30, 56, 61, 64, 67]),
    }, {
      id: "upcoming", slug: "ishita-arjun-engagement", name: "Ishita & Arjun's Engagement", date: "2026-12-13",
      cover: null, createdAt: Date.now(), searches: 0, found: 0, photos: [],
    }],
  };
}

const dist = (a, b) => { let s = 0; for (let i = 0; i < 128; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s); };

// Photos whose closest face is within MATCH of the selfie, best match first.
export function match(event, d) {
  return event.photos
    .map((p) => ({ p, best: Math.min(...p.faces.map((f) => dist(f.d, d))) }))
    .filter((x) => x.best < MATCH)
    .sort((a, b) => a.best - b.best)
    .map(({ p }) => photoView(p));
}

export const isDescriptor = (d) => Array.isArray(d) && d.length === 128 && d.every(Number.isFinite);

const photoView = ({ id, src, w, h, faces }, boxes) => ({ id, src, w, h, faces: faces.length, ...(boxes && { boxes: faces.map((f) => f.box) }) });

export function eventView(e) {
  const { photos, ...rest } = e;
  return { ...rest, cover: e.cover || photos[0]?.src || null, photos: photos.map((p) => photoView(p, true)), stats: { photos: photos.length, faces: photos.reduce((n, p) => n + p.faces.length, 0), searches: e.searches, found: e.found } };
}

// What a guest sees before searching: branding and the event, never the photos or face data.
export function publicEvent(s, e) {
  return { studio: { name: s.name, city: s.city, logo: s.logo }, event: { slug: e.slug, name: e.name, date: e.date, sample: !!e.sample, cover: e.cover || e.photos[0]?.src || null, count: e.photos.length } };
}

// Owner actions. Mutate s, return an error string or null. Inputs come from the browser: validate everything.
export function apply(s, action, b) {
  const ev = s.events.find((e) => e.id === b.eventId);
  switch (action) {
    case "studio": {
      const name = String(b.name || "").trim().slice(0, 60);
      if (!name) return "Studio name is required";
      if (b.logo != null && (typeof b.logo !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(b.logo) || b.logo.length > LIMITS.logo)) return "Logo must be a PNG or JPG under 200 KB";
      Object.assign(s, { name, city: String(b.city || "").trim().slice(0, 40) }, b.logo !== undefined && { logo: b.logo });
      return null;
    }
    case "create": {
      const name = String(b.name || "").trim().slice(0, 80);
      if (!name) return "Event name is required";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || "")) return "Pick the event date";
      if (s.events.length >= LIMITS.events) return `The demo allows ${LIMITS.events} events`;
      let slug = slugify(name);
      while (s.events.some((e) => e.slug === slug)) slug = `${slugify(name).slice(0, 34)}-${newId().slice(0, 4)}`;
      b.event = { id: newId(), slug, name, date: b.date, cover: null, createdAt: Date.now(), searches: 0, found: 0, photos: [] };
      s.events.unshift(b.event);
      return null;
    }
    case "photo": { // b.photo = { id, w, h, faces:[{box,d}] }, image stored by the route; b.asCover = cover image only
      if (!ev) return "Event not found";
      if (b.asCover) { ev.cover = `/api/photo/${b.photo.id}`; return null; }
      if (ev.photos.length >= LIMITS.photos) return `The demo allows ${LIMITS.photos} photos per event`;
      const { id, w, h, faces } = b.photo || {};
      if (!Number.isInteger(w) || !Number.isInteger(h) || !Array.isArray(faces) || faces.length > LIMITS.faces) return "Bad photo data";
      if (!faces.every((f) => isDescriptor(f.d) && Array.isArray(f.box) && f.box.length === 4 && f.box.every(Number.isFinite))) return "Bad face data";
      ev.photos.push({ id, src: `/api/photo/${id}`, w, h, faces: faces.map((f) => ({ box: f.box.map(Math.round), d: f.d.map((v) => +v.toFixed(4)) })) });
      return null;
    }
    case "cover": {
      if (!ev) return "Event not found";
      const p = ev.photos.find((p) => p.id === b.photoId);
      if (!p) return "Photo not found";
      ev.cover = p.src;
      return null;
    }
    case "removePhoto": {
      if (!ev) return "Event not found";
      const p = ev.photos.find((p) => p.id === b.photoId);
      if (!p) return "Photo not found";
      ev.photos = ev.photos.filter((x) => x !== p);
      if (ev.cover === p.src) ev.cover = null;
      b.removed = p.src.startsWith("/api/photo/") ? [p.id] : [];
      return null;
    }
    case "removeEvent": {
      if (!ev) return "Event not found";
      s.events = s.events.filter((e) => e !== ev);
      b.removed = [...ev.photos.map((p) => p.src), ev.cover || ""].filter((src) => src.startsWith("/api/photo/")).map((src) => src.slice(11));
      return null;
    }
  }
  return "Unknown action";
}
