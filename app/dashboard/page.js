"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fmtDate, post, useStudio } from "@/lib/client";
import { toCanvas } from "@/lib/face";
import { Header } from "./header";
import { StudioMark, btnGold, btnLine, card, input } from "@/components/ui";

export default function Dashboard() {
  const [data, setData] = useStudio();
  if (!data) return <main className="grid flex-1 place-items-center text-muted">Loading your studio…</main>;
  return (
    <>
      <Header studio={data.studio} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-6">
        <h1 className="mt-8 font-display text-4xl font-semibold">Your events</h1>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.events.map((e) => <EventCard key={e.id} e={e} />)}
          <NewEvent />
        </div>
        <Branding studio={data.studio} setData={setData} />
        <button onClick={async () => confirm("Reset all demo data? Your uploads will be deleted.") && setData(await post("/api/studio", { action: "reset" }))} className="mt-10 text-sm text-muted underline-offset-4 hover:text-paper hover:underline">
          Reset demo data
        </button>
      </main>
    </>
  );
}

function EventCard({ e }) {
  return (
    <Link href={`/dashboard/${e.id}`} className={`${card} group overflow-hidden transition-colors hover:border-gold/50`}>
      <div className="aspect-[3/2] bg-raise">
        {e.cover && <img src={e.cover} alt="" className="h-full w-full object-cover transition-opacity group-hover:opacity-90" />}
      </div>
      <div className="p-4">
        <p className="font-display text-2xl font-semibold leading-tight">{e.name}</p>
        <p className="mt-0.5 text-sm text-muted">{fmtDate(e.date)}</p>
        <p className="num mt-3 text-sm text-muted">
          <b className="font-medium text-paper">{e.stats.photos}</b> photos · <b className="font-medium text-paper">{e.stats.faces}</b> faces · <b className="font-medium text-paper">{e.stats.searches}</b> guest searches
        </p>
      </div>
    </Link>
  );
}

function NewEvent() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(ev) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget), cover = f.get("cover");
    setBusy(true); setError("");
    try {
      const { created } = await post("/api/studio", { action: "create", name: f.get("name"), date: f.get("date") });
      if (cover?.size) {
        const c = await toCanvas(cover);
        await post("/api/studio", { action: "photo", asCover: true, eventId: created, image: c.toDataURL("image/jpeg", 0.82), photo: { w: c.width, h: c.height, faces: [] } });
      }
      router.push(`/dashboard/${created}`);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <form onSubmit={submit} className={`${card} flex flex-col gap-3 border-dashed p-5`}>
      <p className="font-display text-2xl font-semibold">New event</p>
      <input name="name" required maxLength={80} placeholder="e.g. Mehta & Shah Sangeet" className={input} aria-label="Event name" />
      <input name="date" type="date" required className={`${input} [color-scheme:dark]`} aria-label="Event date" />
      <label className="text-sm text-muted">
        Cover photo (optional)
        <input name="cover" type="file" accept="image/*" className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-raise file:px-4 file:py-2 file:text-paper" />
      </label>
      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
      <button disabled={busy} className={`${btnGold} mt-auto`}>{busy ? "Creating…" : "Create event"}</button>
    </form>
  );
}

function Branding({ studio, setData }) {
  const [logo, setLogo] = useState(studio.logo);
  const [msg, setMsg] = useState("");

  async function pickLogo(file) {
    if (!file) return;
    const c = await toCanvas(file, 256);
    setLogo(c.toDataURL("image/jpeg", 0.9));
  }
  async function save(ev) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    try { setData(await post("/api/studio", { action: "studio", name: f.get("name"), city: f.get("city"), logo })); setMsg("Saved"); }
    catch (err) { setMsg(err.message); }
  }

  return (
    <section className={`${card} mt-12 grid gap-8 p-6 md:grid-cols-2`}>
      <form onSubmit={save} className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">Your branding</h2>
        <p className="text-sm text-muted">Shown at the top of every guest gallery.</p>
        <input name="name" required defaultValue={studio.name} className={input} aria-label="Studio name" />
        <input name="city" defaultValue={studio.city} placeholder="City" className={input} aria-label="City" />
        <div className="flex flex-wrap items-center gap-3">
          <label className={`${btnLine} cursor-pointer text-sm`}>
            Upload logo
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickLogo(e.target.files[0])} />
          </label>
          {logo && <button type="button" onClick={() => setLogo(null)} className="text-sm text-muted hover:text-paper">Remove logo</button>}
        </div>
        <div className="flex items-center gap-3 pt-2">
          <button className={btnGold}>Save branding</button>
          {msg && <span className="text-sm text-muted" role="status">{msg}</span>}
        </div>
      </form>
      <div>
        <p className="text-sm text-muted">Guests see</p>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-night p-4">
          <StudioMark studio={{ ...studio, logo }} />
          <div>
            <p className="font-medium">{studio.name}</p>
            <p className="text-sm text-muted">{studio.city}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
