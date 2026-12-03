"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import QRCode from "qrcode";
import { Suspense, useEffect, useState } from "react";
import { fmtDate, post, saveBlob, useStudio } from "@/lib/client";
import { facesInPhoto, toCanvas } from "@/lib/face";
import { Shell } from "../header";
import { Aperture, Brackets, Icon, btnBone, btnLine, hair, icons, meta } from "@/components/ui";

const pad = (n) => String(n).padStart(2, "0");

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><EventPage /></Suspense>;
}

function EventPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useStudio();
  const e = data?.events.find((x) => x.id === id);
  if (!data) return <main className="grid flex-1 place-items-center"><Aperture className="breathe h-7 w-7 text-amber" /></main>;
  if (!e) return <main className="grid flex-1 place-items-center text-ash"><Link href="/dashboard" className="underline">Event not found. Back to events</Link></main>;

  const act = async (action, extra) => setData(await post("/api/studio", { action, eventId: e.id, ...extra }));
  async function removeEvent() {
    if (!confirm(`Delete “${e.name}” and all its photos?`)) return;
    await act("removeEvent");
    router.push("/dashboard");
  }
  const { photos, faces, searches, found } = e.stats;

  return (
    <Shell studio={data.studio}>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-10">
        <div className={`${meta} mt-6 flex items-center justify-between lg:mt-10`}>
          <Link href="/dashboard" className="inline-flex items-center gap-1 hover:text-bone"><Icon d={icons.back} className="h-3.5 w-3.5" /> All events</Link>
          <button onClick={removeEvent} className="hover:text-red-300">Delete event</button>
        </div>

        <div className="relative mt-4 overflow-hidden bg-film">
          {e.cover && <img src={e.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative flex min-h-64 flex-col justify-end gap-5 p-5 sm:min-h-[22rem] sm:flex-row sm:items-end sm:justify-between sm:p-8">
            <div>
              <p className={`${meta} text-bone/80`}>{fmtDate(e.date)} · /e/{e.slug}</p>
              <h1 className="mt-2 font-display text-5xl leading-none font-light sm:text-7xl">{e.name}</h1>
            </div>
            <a href={`/e/${e.slug}`} target="_blank" className={`${btnBone} self-start sm:self-auto`}>Open guest page <Icon d={icons.external} className="h-4 w-4" /></a>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-px border-b border-edge bg-edge lg:grid-cols-4">
          <Stat k="Frames" v={photos} />
          <Stat k="Faces indexed" v={faces} />
          <Stat k="Guest searches" v={searches} />
          <div className="bg-black px-4 py-5">
            <dt className={meta}>Found their photos</dt>
            <dd className="num mt-1 flex items-baseline gap-2"><span className="font-display text-5xl font-light">{found}</span><span className={meta}>{searches ? `${Math.round((found / searches) * 100)}%` : "no searches yet"}</span></dd>
            <div className="mt-3 h-px bg-edge"><div className="h-px bg-amber" style={{ width: `${searches ? (found / searches) * 100 : 0}%` }} /></div>
          </div>
        </dl>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_19rem]">
          <Upload e={e} setData={setData} />
          <Share e={e} />
        </div>

        <div className="mt-16 flex flex-wrap items-end justify-between gap-2 border-b border-edge pb-3">
          <h2 className="font-display text-4xl font-light">Contact sheet</h2>
          <p className={`${meta} flex items-center gap-2`}><span className="h-2.5 w-2.5 border border-amber" /> faces found · {photos} frames</p>
        </div>
        {e.photos.length ? (
          <ul className="mt-5 columns-2 gap-3 sm:columns-3 lg:columns-4">
            {e.photos.map((p, i) => <Photo key={p.id} p={p} n={i + 1} cover={e.cover === p.src} act={act} />)}
          </ul>
        ) : (
          <div className="mt-5 grid place-items-center border border-dashed border-edge px-6 py-20 text-center">
            <Aperture className="h-8 w-8 text-bone/20" />
            <p className="mt-4 font-display text-3xl font-light">No frames yet</p>
            <p className="mt-1 max-w-sm text-sm text-ash">Upload the gallery after the event. Guests can scan the QR now: they&apos;ll see the event page and can search once photos are in.</p>
          </div>
        )}
      </main>
    </Shell>
  );
}

const Stat = ({ k, v }) => (
  <div className="bg-black px-4 py-5">
    <dt className={meta}>{k}</dt>
    <dd className="num mt-1 font-display text-5xl font-light">{v}</dd>
  </div>
);

// Face boxes over a photo, as % so they scale with it.
const Boxes = ({ boxes, w, h, pop }) => boxes.map(([x, y, bw, bh], i) => (
  <span key={i} className={`absolute border border-amber ${pop ? "pop" : ""}`}
    style={{ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%`, width: `${(bw / w) * 100}%`, height: `${(bh / h) * 100}%`, animationDelay: pop ? `${i * 90}ms` : undefined }} />
));

function Photo({ p, n, cover, act }) {
  return (
    <li className="group mb-4 break-inside-avoid">
      <div className="relative bg-film" style={{ aspectRatio: `${p.w}/${p.h}` }}>
        <img src={p.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full" />
        <Boxes boxes={p.boxes} w={p.w} h={p.h} />
      </div>
      <div className={`${meta} mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 whitespace-nowrap`}>
        <span><span className="text-bone">{pad(n)}</span> · {p.faces} {p.faces === 1 ? "face" : "faces"}{cover && <span className="ml-1.5 text-amber">· cover</span>}</span>
        <span className="flex gap-3 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {!cover && <button onClick={() => act("cover", { photoId: p.id })} className="hover:text-bone">Set cover</button>}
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
    <section>
      <div className="flex items-baseline justify-between gap-3 border-b border-edge pb-3">
        <h2 className="font-display text-4xl font-light">Upload</h2>
        <span className={`${meta} num`}>{job ? `${pad(job.done)}/${pad(job.total)} · ${pct}%` : "jpg · png"}</span>
      </div>
      {busy ? (
        <div className="mt-5 grid gap-6 sm:grid-cols-[auto_1fr]" role="status">
          <div className="relative bg-film p-3">
            <div className="relative" style={job.now ? { aspectRatio: `${job.now.w}/${job.now.h}`, width: `min(100%, ${((17 * job.now.w) / job.now.h).toFixed(1)}rem)` } : { width: "16rem", aspectRatio: "4/3" }}>
              {job.now ? (
                <>
                  <img key={job.done} src={job.now.src} alt="" className="develop absolute inset-0 h-full w-full" />
                  {job.now.boxes ? <Boxes boxes={job.now.boxes} w={job.now.w} h={job.now.h} pop /> : <span className="scan absolute inset-x-0 h-px bg-amber" />}
                </>
              ) : <div className="grid h-full place-items-center"><Aperture className="breathe h-8 w-8 text-amber" /></div>}
            </div>
            <Brackets size="h-4 w-4" className="border-bone/60" />
          </div>
          <div className="flex min-w-0 flex-col justify-center">
            <p className="num font-display text-6xl leading-none font-light">{pad(job.done)}<span className="text-ash">/{pad(job.total)}</span></p>
            <p className={`${meta} num mt-2`}>{job.faces} faces indexed</p>
            <div className="mt-5 h-px bg-edge"><div className="h-px bg-amber transition-[width] duration-500" style={{ width: `${pct}%` }} /></div>
            <p className={`${meta} mt-3 truncate`}>{job.note}</p>
            {job.recent.length > 0 && (
              <div className="mt-5 flex gap-1">
                {job.recent.map((r) => <img key={r.k} src={r.src} alt="" className="develop h-11 w-11 object-cover" />)}
              </div>
            )}
          </div>
        </div>
      ) : (
        <label
          onDragOver={(ev) => ev.preventDefault()}
          onDrop={(ev) => { ev.preventDefault(); run(ev.dataTransfer.files); }}
          className="mt-5 flex cursor-pointer flex-col items-center justify-center border border-dashed border-edge px-4 py-14 text-center transition hover:border-bone/40"
        >
          <Icon d={icons.upload} className="h-6 w-6 text-amber" />
          <span className="mt-4 font-display text-2xl font-light">Drop the gallery here, or click to choose</span>
          <span className="mt-1 max-w-sm text-sm text-ash">Many photos at once. Faces are found on this computer, then each photo is saved.</span>
          <input type="file" multiple accept="image/*" className="sr-only" onChange={(ev) => { run(ev.target.files); ev.target.value = ""; }} />
        </label>
      )}
      {job && !busy && (
        <p className={`${meta} num fade-in mt-4 flex items-center gap-2`} role="status">
          <Icon d={icons.check} className="h-3.5 w-3.5 text-amber" /> {job.done} of {job.total} frames added · {job.faces} faces indexed
        </p>
      )}
      {job?.errors.map((x) => <p key={x} className="mt-1 text-sm text-red-300">{x}</p>)}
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
    QRCode.toDataURL(u, { margin: 1, width: 480, color: { dark: "#0b0a09", light: "#ece6db" } }).then(setQr);
  }, [e.slug]);

  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-edge pb-3">
        <h2 className="font-display text-4xl font-light">Share</h2>
        <span className={meta}>table card</span>
      </div>
      {/* The printed card guests will scan at the venue. */}
      <div className="mt-5 bg-bone px-5 py-6 text-center text-black">
        <p className="font-mono text-[10px] tracking-wide text-black/60">FIND YOUR PHOTOS</p>
        <p className="mt-1 font-display text-2xl leading-tight">{e.name}</p>
        {qr ? <img src={qr} alt={`QR code for ${url}`} className="mx-auto mt-4 w-36" /> : <div className="mx-auto mt-4 h-36 w-36 bg-black/10" />}
        <p className="mt-3 text-xs text-black/60">Scan, take a selfie, see only your photos</p>
      </div>
      <button onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className={`${hair} mt-3 flex w-full items-center gap-2 px-3 py-2.5 text-left font-mono text-xs transition hover:border-bone/40`}>
        <Icon d={copied ? icons.check : icons.link} className="h-3.5 w-3.5 shrink-0 text-ash" />
        <span className="min-w-0 flex-1 truncate text-ash">{url.replace(/^https?:\/\//, "")}</span>
        <span>{copied ? "copied" : "copy"}</span>
      </button>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button onClick={async () => saveBlob(await (await fetch(qr)).blob(), `${e.slug}-qr.png`)} className={btnLine}>Download QR</button>
        <a href={`/e/${e.slug}`} target="_blank" className={btnBone}>Guest page</a>
      </div>
    </section>
  );
}
