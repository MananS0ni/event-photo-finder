import { getBlob } from "@/lib/store";

export async function GET(req, { params }) {
  const buf = await getBlob((await params).id);
  if (!buf) return new Response("Not found", { status: 404 });
  return new Response(buf, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400, immutable" } });
}
