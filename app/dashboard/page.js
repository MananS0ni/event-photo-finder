"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fmtDate, post, useStudio } from "@/lib/client";
import { toCanvas } from "@/lib/face";
import { Shell } from "./header";
import { Aperture, Icon, StudioMark, btnBone, btnLine, hair, icons, input, meta } from "@/components/ui";

const pad = (n) => String(n).padStart(2, "0");

export default function Dashboard() {
  const [data, setData] = useStudio();
  if (!data) return <main className="grid flex-1 place-items-center"><Aperture className="breathe h-7 w-7 text-amber" /></main>;
  const sum = (k) => data.events.reduce((n, e) => n + e.stats[k], 0);
  const searches = sum("searches");
  return (
    <Shell studio={data.studio}>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-10">
        <div className="mt-10 flex flex-wrap items-end justify-between gap-4 lg:mt-14">
          <div>
            <p className={meta}>{data.studio.name} · {pad(data.events.length)} galleries</p>
            <h1 className="mt-2 font-display text-6xl leading-none font-light">Events</h1>
          </div>
          <a href="#new" className={`${btnBone} max-sm:hidden`}><Icon d={icons.plus} className="h-4 w-4" /> New event</a>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-px border-y border-edge bg-edge sm:grid-cols-4">
          {[
            ["Photos", sum("photos")],
            ["Faces indexed", sum("faces")],
            ["Guest searches", searches],
            ["Found their photos", searches ? `${Math.round((sum("found") / searches) * 100)}%` : "–"],
          ].map(([k, v]) => (
            <div key={k} className="bg-black px-4 py-5">
              <dt className={meta}>{k}</dt>
              <dd className="num mt-1 font-display text-5xl font-light">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
          {data.events.map((e, i) => <EventCard key={e.id} e={e} i={i} />)}
          <NewEvent />
        </div>

        <Branding studio={data.studio} cover={data.events.find((e) => e.cover)?.cover} setData={setData} />
        <button onClick={async () => confirm("Reset all demo data? Your uploads will be deleted.") && setData(await post("/api/studio", { action: "reset" }))} className="mt-12 text-sm text-ash underline-offset-4 hover:text-bone hover:underline">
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
    <Link href={`/dashboard/${e.id}`} className="rise group block" style={{ animationDelay: `${i * 80}ms` }}>
      <div className="relative aspect-[4/3] overflow-hidden bg-film">
        {e.cover ? (
          <img src={e.cover} alt="" className="h-full w-full object-cover opacity-90 transition duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-100" />
        ) : (
          <div className={`${hair} grid h-full place-items-center border-dashed text-center`}>
            <div><Aperture className="mx-auto h-8 w-8 text-bone/20" /><p className={`${meta} mt-3`}>No frames yet · upload after the event</p></div>
          </div>
        )}
      </div>
      <div className={`${meta} mt-3 flex items-center justify-between`}>
        <span>{pad(i + 1)} · {fmtDate(e.date)}</span>
        <span className="flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-amber" : "bg-ash/40"}`} />{live ? "live" : upcoming(e.date) ? "upcoming" : "empty"}</span>
      </div>
      <p className="mt-1.5 font-display text-[30px] leading-tight font-light transition group-hover:text-amber">{e.name}</p>
      <p className={`${meta} num mt-2`}>{e.stats.photos} frames · {e.stats.faces} faces · {e.stats.searches} searches</p>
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
    <button id="new" onClick={() => setOpen(true)} className="flex aspect-[4/3] flex-col items-center justify-center border border-dashed border-edge text-ash transition hover:border-bone/40 hover:text-bone">
      <Icon d={icons.plus} className="h-6 w-6" />
      <span className="mt-3 font-display text-3xl font-light text-bone">New event</span>
      <span className={`${meta} mt-1`}>wedding · sangeet · birthday</span>
    </button>
  );

  return (
    <form id="new" onSubmit={submit} className={`${hair} fade-in flex flex-col gap-3 p-5`}>
      <p className="font-display text-3xl font-light">New event</p>
      <input name="name" required autoFocus maxLength={80} placeholder="e.g. Mehta & Shah Sangeet" className={input} aria-label="Event name" />
      <input name="date" type="date" required className={`${input} [color-scheme:dark]`} aria-label="Event date" />
      <label className={meta}>
        Cover photo (optional)
        <input name="cover" type="file" accept="image/*" className="mt-1.5 block w-full font-sans text-sm text-ash file:mr-3 file:rounded-[3px] file:border-0 file:bg-film file:px-4 file:py-2 file:text-bone" />
      </label>
      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
      <div className="mt-auto flex gap-2">
        <button type="button" onClick={() => setOpen(false)} className={btnLine}>Cancel</button>
        <button disabled={busy} className={`${btnBone} flex-1`}>{busy ? "Creating…" : "Create event"}</button>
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
    <section id="branding" className={`${hair} mt-20 grid scroll-mt-20 md:grid-cols-[1fr_22rem]`}>
      <form onSubmit={save} className="space-y-3 p-6 sm:p-8">
        <p className={meta}>Branding</p>
        <h2 className="font-display text-4xl font-light">Your name on every gallery</h2>
        <p className="text-sm text-ash">Shown at the top of the guest page, so guests remember who took the photos.</p>
        <input name="name" required value={name} onChange={(e) => setName(e.target.value)} className={`${input} mt-2`} aria-label="Studio name" />
        <input name="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className={input} aria-label="City" />
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <label className={`${btnLine} cursor-pointer`}>
            <Icon d={icons.upload} className="h-4 w-4" /> Upload logo
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickLogo(e.target.files[0])} />
          </label>
          {logo && <button type="button" onClick={() => setLogo(null)} className="text-sm text-ash hover:text-bone">Remove logo</button>}
        </div>
        <div className="flex items-center gap-3 pt-3">
          <button className={btnBone}>Save branding</button>
          {msg && <span className="fade-in inline-flex items-center gap-1 text-sm text-ash" role="status">{msg === "Saved" && <Icon d={icons.check} className="h-4 w-4 text-amber" />}{msg}</span>}
        </div>
      </form>
      <div className="relative min-h-72 border-t border-edge md:border-t-0 md:border-l">
        {cover && <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />}
        <div className="relative flex items-center gap-3 bg-black/70 px-5 py-4">
          <StudioMark studio={{ name: name || "Studio", logo }} />
          <div className="leading-tight">
            <p className="text-sm">{name || "Your studio"}</p>
            <p className={meta}>{city}</p>
          </div>
        </div>
        <p className={`${meta} absolute right-4 bottom-3 bg-black/70 px-1.5 py-0.5`}>guest view</p>
      </div>
    </section>
  );
}
