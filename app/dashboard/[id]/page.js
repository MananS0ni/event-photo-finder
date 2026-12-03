"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import QRCode from "qrcode";
import { Suspense, useEffect, useState } from "react";
import { fmtDate, post, saveBlob, useStudio } from "@/lib/client";
import { facesInPhoto, toCanvas } from "@/lib/face";
import { Shell } from "../header";
import { Aperture, Icon, btnInk, btnLight, btnLine, card, icons, label } from "@/components/ui";

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><EventPage /></Suspense>;
}

function EventPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useStudio();
  const e = data?.events.find((x) => x.id === id);
  if (!data) return <main className="grid flex-1 place-items-center"><Aperture className="breathe h-8 w-8 text-marigold" /></main>;
  if (!e) return <main className="grid flex-1 place-items-center text-stone"><Link href="/dashboard" className="underline">Event not found. Back to events</Link></main>;

  const act = async (action, extra) => setData(await post("/api/studio", { action, eventId: e.id, ...extra }));
  async function removeEvent() {
    if (!confirm(`Delete “${e.name}” and all its photos?`)) return;
    await act("removeEvent");
    router.push("/dashboard");
  }
  const { photos, faces, searches, found } = e.stats;

  return (
    <Shell studio={data.studio}>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-8">
        <div className="relative mt-4 overflow-hidden rounded-3xl bg-night text-ivory lg:mt-8">
          {e.cover && <img src={e.cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-75" />}
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-night/10" />
          <div className="relative flex min-h-64 flex-col justify-between gap-10 p-5 sm:min-h-80 sm:p-8">
            <div className="flex items-center justify-between">
              <Link href="/dashboard" className="inline-flex items-center gap-1 rounded-full bg-night/40 px-3 py-1.5 text-sm backdrop-blur hover:bg-night/60"><Icon d={icons.back} className="h-4 w-4" /> All events</Link>
              <button onClick={removeEvent} className="rounded-full px-3 py-1.5 text-sm text-ivory/70 hover:text-ivory">Delete event</button>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-sm text-ivory/75">{fmtDate(e.date)}</p>
                <h1 className="mt-1 font-display text-4xl leading-none font-medium sm:text-6xl">{e.name}</h1>
              </div>
              <a href={`/e/${e.slug}`} target="_blank" className={btnLight}>Open guest page <Icon d={icons.external} className="h-4 w-4" /></a>
            </div>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
          <Stat k="Photos" v={photos} />
          <Stat k="Faces found" v={faces} />
          <Stat k="Guest searches" v={searches} />
          <div className="bg-card px-5 py-4">
            <dt className="text-sm text-stone">Found their photos</dt>
            <dd className="num mt-1 flex items-baseline gap-2"><span className="font-display text-4xl font-medium">{found}</span><span className="text-sm text-stone">{searches ? `${Math.round((found / searches) * 100)}% of searches` : "no searches yet"}</span></dd>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-marigold" style={{ width: `${searches ? (found / searches) * 100 : 0}%` }} /></div>
          </div>
        </dl>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_21rem]">
          <Upload e={e} setData={setData} />
          <Share e={e} />
        </div>

        <div className="mt-14 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-3xl font-medium">Photos <span className="num text-stone">{photos}</span></h2>
          <p className="flex items-center gap-2 text-sm text-stone"><span className="h-3 w-3 rounded-[3px] border-[1.5px] border-marigold" /> Faces the app found · hover a photo to set the cover or remove it</p>
        </div>
        {e.photos.length ? (
          <ul className="mt-5 columns-2 gap-3 sm:columns-3 lg:columns-4">
            {e.photos.map((p) => <Photo key={p.id} p={p} cover={e.cover === p.src} act={act} />)}
          </ul>
        ) : (
          <div className="mt-5 grid place-items-center rounded-2xl border border-dashed border-ink/20 px-6 py-16 text-center">
            <Aperture className="h-9 w-9 text-ink/25" />
            <p className="mt-3 font-display text-2xl font-medium">No photos yet</p>
            <p className="mt-1 max-w-sm text-sm text-stone">Upload the gallery after the event. Guests can scan the QR now: they&apos;ll see the event page and can search once photos are in.</p>
          </div>
        )}
      </main>
    </Shell>
  );
}

const Stat = ({ k, v }) => (
  <div className="bg-card px-5 py-4">
    <dt className="text-sm text-stone">{k}</dt>
    <dd className="num mt-1 font-display text-4xl font-medium">{v}</dd>
  </div>
);

// Face boxes over a photo, as % so they scale with it.
const Boxes = ({ boxes, w, h, pop }) => boxes.map(([x, y, bw, bh], i) => (
  <span key={i} className={`absolute rounded-[3px] border-[1.5px] border-marigold shadow-[0_0_0_1px_rgba(0,0,0,0.25)] ${pop ? "pop" : ""}`}
    style={{ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%`, width: `${(bw / w) * 100}%`, height: `${(bh / h) * 100}%`, animationDelay: pop ? `${i * 90}ms` : undefined }} />
));

function Photo({ p, cover, act }) {
  return (
    <li className="group relative mb-3 break-inside-avoid overflow-hidden rounded-xl bg-sand">
      <div className="relative" style={{ aspectRatio: `${p.w}/${p.h}` }}>
        <img src={p.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full" />
        <Boxes boxes={p.boxes} w={p.w} h={p.h} />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 whitespace-nowrap bg-gradient-to-t from-black/75 to-transparent px-3 pt-8 pb-2.5 text-xs text-ivory">
        <span>{p.faces} {p.faces === 1 ? "face" : "faces"}{cover && <b className="ml-2 rounded-full bg-ivory px-2 py-0.5 font-medium text-ink">Cover</b>}</span>
        <span className="flex gap-3 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {!cover && <button onClick={() => act("cover", { photoId: p.id })} className="hover:text-marigold">Set cover</button>}
          <button onClick={() => act("removePhoto", { photoId: p.id })} className="hover:text-red-300">Remove</button>
        </span>
      </div>
    </li>
  );
}

function Upload({ e, setData }) {
  const [job, setJob] = useState(null); // { total, done, faces, note, errors[], now: { src, w, h, boxes }, recent[] }

  async function run(files) {
    files = [...files].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    const j = { total: files.length, done: 0, faces: 0, note: "Loading the face model (about 12 MB, only the first time)…", errors: [], now: null, recent: [] };
    setJob({ ...j });
    // One at a time: keeps the phone/laptop responsive and each request small (the server saves one photo per call).
    for (const file of files) {
      try {
        const c = await toCanvas(file);
        const image = c.toDataURL("image/jpeg", 0.82);
        j.now = { src: image, w: c.width, h: c.height, boxes: null };
        j.note = `Finding faces in ${file.name}`; setJob({ ...j });
        const faces = await facesInPhoto(c);
        j.now = { ...j.now, boxes: faces.map((f) => f.box) };
        setJob({ ...j });
        setData(await post("/api/studio", { action: "photo", eventId: e.id, image, photo: { w: c.width, h: c.height, faces } }));
        j.faces += faces.length;
        j.recent = [{ k: j.done, src: image }, ...j.recent].slice(0, 6);
      } catch (err) {
        j.errors.push(`${file.name}: ${err.message}`);
        if (err.status === 400 && /allows/.test(err.message)) break;
      }
      j.done++; setJob({ ...j });
    }
    j.note = null; setJob({ ...j });
  }

  const busy = job && job.note;
  const pct = job ? Math.round((job.done / job.total) * 100) : 0;
  return (
    <section className={`${card} p-5 sm:p-6`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-3xl font-medium">Upload photos</h2>
        {job && <span className="num text-sm text-stone">{pct}%</span>}
      </div>
      {busy ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-[minmax(0,15rem)_1fr]" role="status">
          <div className="relative overflow-hidden rounded-xl bg-night" style={job.now ? { aspectRatio: `${job.now.w}/${job.now.h}`, width: `min(100%, ${((18 * job.now.w) / job.now.h).toFixed(1)}rem)` } : { aspectRatio: "4/3" }}>
            {job.now ? (
              <>
                <img key={job.done} src={job.now.src} alt="" className="fade-in absolute inset-0 h-full w-full" />
                {job.now.boxes ? <Boxes boxes={job.now.boxes} w={job.now.w} h={job.now.h} pop /> : <span className="scan absolute inset-x-0 h-0.5 bg-marigold shadow-[0_0_16px_2px] shadow-marigold/60" />}
              </>
            ) : <div className="grid h-full place-items-center"><Aperture className="spin-slow h-9 w-9 text-marigold" /></div>}
          </div>
          <div className="flex min-w-0 flex-col justify-center">
            <p className="num font-display text-4xl font-medium">{job.done} <span className="text-stone">of {job.total}</span></p>
            <p className="num mt-1 text-sm text-stone">{job.faces} faces found so far</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-marigold transition-[width] duration-500" style={{ width: `${pct}%` }} /></div>
            <p className="mt-3 truncate text-sm text-stone">{job.note}</p>
            {job.recent.length > 0 && (
              <div className="mt-4 flex gap-1.5">
                {job.recent.map((r) => <img key={r.k} src={r.src} alt="" className="pop h-11 w-11 rounded-md object-cover" />)}
              </div>
            )}
          </div>
        </div>
      ) : (
        <label
          onDragOver={(ev) => ev.preventDefault()}
          onDrop={(ev) => { ev.preventDefault(); run(ev.dataTransfer.files); }}
          className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 bg-ivory px-4 py-12 text-center transition hover:border-ink/40 hover:bg-sand/40"
        >
          <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-ivory"><Icon d={icons.upload} /></span>
          <span className="mt-4 font-medium">Drop the gallery here, or click to choose</span>
          <span className="mt-1 max-w-sm text-sm text-stone">JPG or PNG, many at once. Faces are found on this computer, then each photo is saved.</span>
          <input type="file" multiple accept="image/*" className="sr-only" onChange={(ev) => { run(ev.target.files); ev.target.value = ""; }} />
        </label>
      )}
      {job && !busy && (
        <p className="num fade-in mt-4 flex items-center gap-2 text-sm" role="status">
          <Icon d={icons.check} className="h-4 w-4 text-marigold-deep" /> {job.done} of {job.total} photos added · {job.faces} faces found
        </p>
      )}
      {job?.errors.map((x) => <p key={x} className="mt-1 text-sm text-red-700">{x}</p>)}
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
    QRCode.toDataURL(u, { margin: 1, width: 480, color: { dark: "#1d1915", light: "#fffdf9" } }).then(setQr);
  }, [e.slug]);

  return (
    <section className={`${card} overflow-hidden`}>
      {/* Looks like the printed table card guests will scan. */}
      <div className="bg-sand/60 p-5">
        <div className="rounded-xl bg-card px-5 py-6 text-center shadow-[0_1px_2px_rgba(29,25,21,0.06),0_12px_30px_-12px_rgba(29,25,21,0.25)]">
          <p className={label}>Find your photos</p>
          <p className="mt-1 font-display text-2xl leading-tight font-medium">{e.name}</p>
          {qr ? <img src={qr} alt={`QR code for ${url}`} className="mx-auto mt-4 w-36" /> : <div className="mx-auto mt-4 h-36 w-36 rounded bg-sand" />}
          <p className="mt-3 text-xs text-stone">Scan, take a selfie, see only your photos</p>
        </div>
      </div>
      <div className="space-y-2 p-4">
        <button onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="flex w-full items-center gap-2 rounded-xl bg-ivory px-3 py-2.5 text-left text-sm transition hover:bg-sand/60">
          <Icon d={copied ? icons.check : icons.link} className="h-4 w-4 shrink-0 text-stone" />
          <span className="min-w-0 flex-1 truncate">{url.replace(/^https?:\/\//, "")}</span>
          <span className="font-medium">{copied ? "Copied" : "Copy"}</span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={async () => saveBlob(await (await fetch(qr)).blob(), `${e.slug}-qr.png`)} className={`${btnLine} text-sm`}>Download QR</button>
          <a href={`/e/${e.slug}`} target="_blank" className={`${btnInk} text-sm`}>Guest page</a>
        </div>
      </div>
    </section>
  );
}
