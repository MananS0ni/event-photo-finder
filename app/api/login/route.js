import { cookies } from "next/headers";

// Demo login. A real client gets proper accounts; these defaults are public on purpose.
const EMAIL = process.env.OWNER_EMAIL || "studio@goldenhour.demo";
const PASSWORD = process.env.OWNER_PASSWORD || "demo1234";

export async function POST(req) {
  const { email, password, demo } = await req.json().catch(() => ({}));
  if (!demo && (String(email).trim().toLowerCase() !== EMAIL || password !== PASSWORD))
    return Response.json({ error: "Wrong email or password" }, { status: 401 });
  (await cookies()).set("epf_owner", "1", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete("epf_owner");
  return Response.json({ ok: true });
}
