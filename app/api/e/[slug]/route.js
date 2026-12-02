import { isDescriptor, match, publicEvent } from "@/lib/events";
import { load, save } from "@/lib/store";

const find = async (params) => {
  const s = await load();
  return [s, s.events.find((e) => e.slug === (params.slug))];
};
const missing = () => Response.json({ error: "This event link is not active" }, { status: 404 });

export async function GET(req, { params }) {
  const [s, e] = await find(await params);
  return e ? Response.json(publicEvent(s, e)) : missing();
}

// Guest search. The browser sends only the 128-number face code of the selfie, never the photo.
// shortcut: no rate limit; add one per IP before a real launch so nobody can probe faces in bulk.
export async function POST(req, { params }) {
  const [s, e] = await find(await params);
  if (!e) return missing();
  const { d } = await req.json().catch(() => ({}));
  if (!isDescriptor(d)) return Response.json({ error: "Bad face data" }, { status: 400 });
  const photos = match(e, d);
  e.searches++;
  if (photos.length) e.found++;
  await save(s);
  return Response.json({ photos });
}
