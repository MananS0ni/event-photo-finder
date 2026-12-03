"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fmtDate, post, useStudio } from "@/lib/client";
import { toCanvas } from "@/lib/face";
import { Shell } from "./header";
import { Aperture, Icon, StudioMark, btnInk, btnLine, card, icons, input, label } from "@/components/ui";

export default function Dashboard() {
  const [data, setData] = useStudio();
  if (!data) return <main className="grid flex-1 place-items-center text-stone"><Aperture className="breathe h-8 w-8 text-marigold" /></main>;
  const sum = (k) => data.events.reduce((n, e) => n + e.stats[k], 0);
  const searches = sum("searches");
  return (
    <Shell studio={data.studio}>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-8">
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4 lg:mt-12">
          <div>
            <p className={label}>{data.studio.name}</p>
            <h1 className="mt-1 font-display text-5xl font-medium tracking-tight">Your events</h1>
          </div>
          <a href="#new" className={`${btnInk} max-sm:hidden`}><Icon d={icons.plus} className="h-4 w-4" /> New event</a>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {[
            ["Galleries", data.events.length],
            ["Photos", sum("photos")],
            ["Guest searches", searches],
            ["Found their photos", searches ? `${Math.round((sum("found") / searches) * 100)}%` : "–"],
          ].map(([k, v]) => (
            <div key={k} className="bg-card px-5 py-4">
              <dt className="text-sm text-stone">{k}</dt>
              <dd className="num mt-1 font-display text-4xl font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {data.events.map((e, i) => <EventCard key={e.id} e={e} i={i} />)}
          <NewEvent />
        </div>

        <Branding studio={data.studio} cover={data.events.find((e) => e.cover)?.cover} setData={setData} />
        <button onClick={async () => confirm("Reset all demo data? Your uploads will be deleted.") && setData(await post("/api/studio", { action: "reset" }))} className="mt-10 text-sm text-stone underline-offset-4 hover:text-ink hover:underline">
          Reset demo data
        </button>
      </main>
    </Shell>
  );
}

const upcoming = (date) => date > new Date().toLocaleDateString("en-CA");

function EventCard({ e, i }) {
  const live = e.stats.photos > 0;
  return (
    <Link href={`/dashboard/${e.id}`} className="rise group block" style={{ animationDelay: `${i * 70}ms` }}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
        {e.cover ? (
          <img src={e.cover} alt="" className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]" />
        ) : (
          <div className="grid h-full place-items-center text-center text-stone">
            <div><Aperture className="mx-auto h-9 w-9 text-ink/25" /><p className="mt-3 text-sm">Upload photos after the event</p></div>
          </div>
        )}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-2.5 py-1 text-xs font-medium">
          <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-marigold" : "bg-stone/50"}`} />
          {live ? "Live for guests" : upcoming(e.date) ? "Upcoming" : "No photos yet"}
        </span>
      </div>
      <p className="mt-4 font-display text-[28px] font-medium leading-tight transition group-hover:text-marigold-deep">{e.name}</p>
      <p className="mt-0.5 text-sm text-stone">{fmtDate(e.date)}</p>
      <p className="num mt-3 flex gap-4 text-sm text-stone">
        <span><b className="font-medium text-ink">{e.stats.photos}</b> photos</span>
        <span><b className="font-medium text-ink">{e.stats.faces}</b> faces</span>
        <span><b className="font-medium text-ink">{e.stats.searches}</b> searches</span>
      </p>
    </Link>
  );
}

function NewEvent() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { // the header's "New event" link (#new) opens the form
    const f = () => location.hash === "#new" && setOpen(true);
    f(); addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);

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

  if (!open) return (
    <button id="new" onClick={() => setOpen(true)} className="group grid aspect-[4/3] place-items-center rounded-2xl border border-dashed border-ink/20 text-stone transition hover:border-ink/40 hover:bg-card hover:text-ink">
      <span className="text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sand transition group-hover:bg-ink group-hover:text-ivory"><Icon d={icons.plus} /></span>
        <span className="mt-3 block font-display text-2xl font-medium text-ink">New event</span>
        <span className="text-sm">A wedding, sangeet, birthday…</span>
      </span>
    </button>
  );

  return (
    <form id="new" onSubmit={submit} className={`${card} fade-in flex flex-col gap-3 p-5`}>
      <p className="font-display text-2xl font-medium">New event</p>
      <input name="name" required autoFocus maxLength={80} placeholder="e.g. Mehta & Shah Sangeet" className={input} aria-label="Event name" />
      <input name="date" type="date" required className={input} aria-label="Event date" />
      <label className="text-sm text-stone">
        Cover photo (optional)
        <input name="cover" type="file" accept="image/*" className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-sand file:px-4 file:py-2 file:text-ink" />
      </label>
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      <div className="mt-auto flex gap-2">
        <button type="button" onClick={() => setOpen(false)} className={btnLine}>Cancel</button>
        <button disabled={busy} className={`${btnInk} flex-1`}>{busy ? "Creating…" : "Create event"}</button>
      </div>
    </form>
  );
}

function Branding({ studio, cover, setData }) {
  const [logo, setLogo] = useState(studio.logo);
  const [name, setName] = useState(studio.name);
  const [city, setCity] = useState(studio.city);
  const [msg, setMsg] = useState("");

  async function pickLogo(file) {
    if (!file) return;
    const c = await toCanvas(file, 256);
    setLogo(c.toDataURL("image/jpeg", 0.9));
  }
  async function save(ev) {
    ev.preventDefault();
    try { setData(await post("/api/studio", { action: "studio", name, city, logo })); setMsg("Saved"); }
    catch (err) { setMsg(err.message); }
  }

  return (
    <section id="branding" className={`${card} mt-16 grid scroll-mt-20 overflow-hidden md:grid-cols-[1fr_22rem]`}>
      <form onSubmit={save} className="space-y-3 p-6 sm:p-8">
        <h2 className="font-display text-3xl font-medium">Your branding</h2>
        <p className="text-sm text-stone">Your name and logo sit at the top of every guest gallery, so guests remember who took the photos.</p>
        <input name="name" required value={name} onChange={(e) => setName(e.target.value)} className={`${input} mt-2`} aria-label="Studio name" />
        <input name="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className={input} aria-label="City" />
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <label className={`${btnLine} cursor-pointer text-sm`}>
            <Icon d={icons.upload} className="h-4 w-4" /> Upload logo
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickLogo(e.target.files[0])} />
          </label>
          {logo && <button type="button" onClick={() => setLogo(null)} className="text-sm text-stone hover:text-ink">Remove logo</button>}
        </div>
        <div className="flex items-center gap-3 pt-3">
          <button className={btnInk}>Save branding</button>
          {msg && <span className="fade-in inline-flex items-center gap-1 text-sm text-stone" role="status">{msg === "Saved" && <Icon d={icons.check} className="h-4 w-4 text-marigold-deep" />}{msg}</span>}
        </div>
      </form>
      <div className="relative min-h-72 bg-night">
        {cover && <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />}
        <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-transparent to-night/80" />
        <p className="absolute right-4 bottom-4 text-xs text-ivory/70">What guests see</p>
        <div className="relative flex items-center gap-3 p-5 text-ivory">
          <StudioMark studio={{ name: name || "Studio", logo }} light />
          <div className="leading-tight">
            <p className="font-medium">{name || "Your studio"}</p>
            <p className="text-sm text-ivory/70">{city}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
