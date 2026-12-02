"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import QRCode from "qrcode";
import { Suspense, useEffect, useState } from "react";
import { fmtDate, post, saveBlob, useStudio } from "@/lib/client";
import { facesInPhoto, toCanvas } from "@/lib/face";
import { Header } from "../header";
import { Icon, btnGold, btnLine, card, icons } from "@/components/ui";

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><EventPage /></Suspense>;
}

function EventPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useStudio();
  const e = data?.events.find((x) => x.id === id);
  if (!data) return <main className="grid flex-1 place-items-center text-muted">Loading event…</main>;
  if (!e) return <main className="grid flex-1 place-items-center text-muted"><Link href="/dashboard" className="underline">Event not found. Back to events</Link></main>;

  const act = async (action, extra) => setData(await post("/api/studio", { action, eventId: e.id, ...extra }));
  async function removeEvent() {
    if (!confirm(`Delete “${e.name}” and all its photos?`)) return;
    await act("removeEvent");
    router.push("/dashboard");
  }

  return (
    <>
      <Header studio={data.studio} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-6">
        <Link href="/dashboard" className="mt-6 inline-flex items-center gap-1 text-sm text-muted hover:text-paper"><Icon d={icons.back} className="h-4 w-4" /> All events</Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl font-semibold">{e.name}</h1>
            <p className="text-muted">{fmtDate(e.date)}</p>
          </div>
          <button onClick={removeEvent} className="text-sm text-muted hover:text-red-300">Delete event</button>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["Photos", e.stats.photos], ["Faces found", e.stats.faces], ["Guest searches", e.stats.searches], ["Guests who found photos", e.stats.found]].map(([k, v]) => (
            <div key={k} className={`${card} p-4`}>
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="num mt-1 font-display text-4xl font-semibold text-gold">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
          <Upload e={e} setData={setData} />
          <Share e={e} />
        </div>

        <h2 className="mt-10 font-display text-2xl font-semibold">Photos</h2>
        <p className="text-sm text-muted">Gold boxes show the faces the app found. Hover a photo to set the cover or remove it.</p>
        {e.photos.length ? (
          <ul className="mt-4 columns-2 gap-3 sm:columns-3 lg:columns-4">
            {e.photos.map((p) => <Photo key={p.id} p={p} cover={e.cover === p.src} act={act} />)}
          </ul>
        ) : <p className="mt-4 text-muted">No photos yet. Upload the gallery above.</p>}
      </main>
    </>
  );
}

function Photo({ p, cover, act }) {
  return (
    <li className="group relative mb-3 break-inside-avoid overflow-hidden rounded-xl bg-raise">
      <div className="relative" style={{ aspectRatio: `${p.w}/${p.h}` }}>
        <img src={p.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full" />
        {p.boxes.map(([x, y, w, h], i) => (
          <span key={i} className="absolute rounded-sm border border-gold/90" style={{ left: `${(x / p.w) * 100}%`, top: `${(y / p.h) * 100}%`, width: `${(w / p.w) * 100}%`, height: `${(h / p.h) * 100}%` }} />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent px-3 pt-6 pb-2 text-xs">
        <span>{p.faces} {p.faces === 1 ? "face" : "faces"}{cover && <b className="ml-2 font-medium text-gold">Cover</b>}</span>
        <span className="flex gap-3 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {!cover && <button onClick={() => act("cover", { photoId: p.id })} className="hover:text-gold">Set cover</button>}
          <button onClick={() => act("removePhoto", { photoId: p.id })} className="hover:text-red-300">Remove</button>
        </span>
      </div>
    </li>
  );
}

function Upload({ e, setData }) {
  const [job, setJob] = useState(null); // { total, done, faces, note, errors[] }

  async function run(files) {
    files = [...files].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    const j = { total: files.length, done: 0, faces: 0, note: "Loading the face model (about 12 MB, only the first time)…", errors: [] };
    setJob({ ...j });
    // One at a time: keeps the phone/laptop responsive and each request small (the server saves one photo per call).
    for (const file of files) {
      try {
        const c = await toCanvas(file);
        j.note = `Finding faces in ${file.name}`; setJob({ ...j });
        const faces = await facesInPhoto(c);
        setData(await post("/api/studio", { action: "photo", eventId: e.id, image: c.toDataURL("image/jpeg", 0.82), photo: { w: c.width, h: c.height, faces } }));
        j.faces += faces.length;
      } catch (err) {
        j.errors.push(`${file.name}: ${err.message}`);
        if (err.status === 400 && /allows/.test(err.message)) break;
      }
      j.done++; setJob({ ...j });
    }
    j.note = null; setJob({ ...j });
  }

  const busy = job && job.note;
  return (
    <section className={`${card} p-5`}>
      <h2 className="font-display text-2xl font-semibold">Upload photos</h2>
      <label
        onDragOver={(ev) => ev.preventDefault()}
        onDrop={(ev) => { ev.preventDefault(); if (!busy) run(ev.dataTransfer.files); }}
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line px-4 py-10 text-center transition-colors hover:border-gold/60 ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <Icon d={icons.upload} className="h-7 w-7 text-gold" />
        <span className="mt-2 font-medium">Drop photos here or click to choose</span>
        <span className="text-sm text-muted">JPG or PNG, many at once. Faces are found on this computer, then the photo is saved.</span>
        <input type="file" multiple accept="image/*" className="sr-only" disabled={!!busy} onChange={(ev) => { run(ev.target.files); ev.target.value = ""; }} />
      </label>
      {job && (
        <div className="mt-4" role="status">
          <div className="h-1.5 overflow-hidden rounded-full bg-raise">
            <div className="h-full bg-gold transition-[width]" style={{ width: `${(job.done / job.total) * 100}%` }} />
          </div>
          <p className="num mt-2 text-sm">
            {job.done} of {job.total} photos · {job.faces} faces found{!job.note && " · done"}
          </p>
          {job.note && <p className="text-sm text-muted">{job.note}</p>}
          {job.errors.map((x) => <p key={x} className="text-sm text-red-300">{x}</p>)}
        </div>
      )}
    </section>
  );
}

function Share({ e }) {
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const u = `${location.origin}/e/${e.slug}`;
    setUrl(u);
    QRCode.toDataURL(u, { margin: 1, width: 480, color: { dark: "#1c1b1a", light: "#ffffff" } }).then(setQr);
  }, [e.slug]);

  return (
    <section className={`${card} p-5`}>
      <h2 className="font-display text-2xl font-semibold">Share with guests</h2>
      <p className="text-sm text-muted">Print the QR on table cards or send the link on WhatsApp.</p>
      {qr && <img src={qr} alt={`QR code for ${url}`} className="mx-auto mt-4 w-40 rounded-lg" />}
      <p className="mt-3 truncate rounded-lg bg-night px-3 py-2 text-center text-sm text-muted">{url.replace(/^https?:\/\//, "")}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className={`${btnLine} text-sm`}>
          {copied ? "Copied" : "Copy link"}
        </button>
        <button onClick={async () => saveBlob(await (await fetch(qr)).blob(), `${e.slug}-qr.png`)} className={`${btnLine} text-sm`}>Download QR</button>
      </div>
      <a href={`/e/${e.slug}`} target="_blank" className={`${btnGold} mt-2 w-full text-sm`}>Open guest page</a>
    </section>
  );
}
