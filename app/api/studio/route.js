import { cookies } from "next/headers";
import { LIMITS, apply, eventView, newId } from "@/lib/events";
import { dropBlobs, load, putBlob, reset, save } from "@/lib/store";

const isOwner = async () => (await cookies()).get("epf_owner")?.value === "1";
const deny = () => Response.json({ error: "Login required" }, { status: 401 });
const view = (s) => ({ studio: { name: s.name, city: s.city, logo: s.logo }, events: s.events.map(eventView) });

export async function GET() {
  if (!(await isOwner())) return deny();
  return Response.json(view(await load()));
}

// Every owner action returns the full dashboard data, so the page just swaps it in.
export async function POST(req) {
  if (!(await isOwner())) return deny();
  const b = await req.json().catch(() => ({}));
  if (b.action === "reset") return Response.json(view(await reset()));

  if (b.action === "photo") {
    const m = /^data:image\/jpeg;base64,(.+)$/.exec(b.image || "");
    if (!m || m[1].length > LIMITS.image) return Response.json({ error: "Photo must be a JPEG under 2 MB" }, { status: 400 });
    b.photo = { ...b.photo, id: newId() + newId() };
    b.buf = Buffer.from(m[1], "base64");
  }
  const s = await load();
  const error = apply(s, b.action, b);
  if (error) return Response.json({ error }, { status: 400 });
  if (b.buf) await putBlob(b.photo.id, b.buf);
  await save(s);
  await dropBlobs(b.removed);
  return Response.json({ ...view(s), created: b.event?.id });
}
