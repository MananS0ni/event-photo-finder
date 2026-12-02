"use client";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { downloadPhoto, downloadZip, fmtDate, post } from "@/lib/client";
import { selfieFace, toCanvas } from "@/lib/face";
import { Icon, StudioMark, btnGold, btnLine, icons } from "@/components/ui";

const DEMO_GUESTS = [["Riya", "/guests/bride.jpg"], ["Kabir", "/guests/groom.jpg"]];

// useParams() needs a Suspense boundary under Cache Components.
export default function Page() {
  return <Suspense><Guest /></Suspense>;
}

function Guest() {
  const { slug } = useParams();
  const [info, setInfo] = useState(null);
  const [state, setState] = useState({ step: "start" }); // start | working | results | error
  const [open, setOpen] = useState(null);

  useEffect(() => { fetch(`/api/e/${slug}`).then((r) => r.json()).then(setInfo); }, [slug]);

  async function find(src) {
    const selfie = typeof src === "string" ? src : URL.createObjectURL(src);
    setState({ step: "working", selfie, note: "Getting ready (first time takes a few seconds)…" });
    try {
      const c = await toCanvas(src, 800);
      const face = await selfieFace(c);
      if (face.error) return setState({ step: "error", selfie, error: face.error });
      setState({ step: "working", selfie, note: "Looking through the gallery…" });
      const { photos } = await post(`/api/e/${slug}`, { d: face.d });
      setState({ step: "results", selfie, photos });
    } catch (err) {
      setState({ step: "error", selfie, error: err.message || "Something went wrong. Please try again." });
    }
  }

  if (!info) return <main className="grid flex-1 place-items-center text-muted">Opening the gallery…</main>;
  if (!info.event) return <main className="grid flex-1 place-items-center px-6 text-center text-muted">{info.error}</main>;
  const { studio, event } = info;
  const name = event.slug;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 pb-28">
      <header className="flex items-center gap-3 px-5 py-4">
        <StudioMark studio={studio} className="h-9 w-9" />
        <div className="text-sm leading-tight">
          <p className="font-medium">{studio.name}</p>
          {studio.city && <p className="text-muted">{studio.city}</p>}
        </div>
      </header>

      {state.step !== "results" ? (
        <section className="px-5">
          <div className="relative overflow-hidden rounded-3xl">
            {event.cover && <img src={event.cover} alt="" className="aspect-[4/5] w-full object-cover sm:aspect-[16/8]" />}
            <div className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
              <p className="text-sm tracking-wide text-gold">{fmtDate(event.date)}</p>
              <h1 className="mt-1 font-display text-4xl font-semibold leading-tight sm:text-6xl">{event.name}</h1>
              <p className="mt-2 text-paper/80">{event.count} photos · find the ones you are in</p>
            </div>
          </div>

          {state.step === "start" && <Start onPick={find} sample={event.sample} />}
          {state.step === "working" && (
            <div className="fade-in mt-8 flex flex-col items-center text-center" role="status">
              <img src={state.selfie} alt="Your selfie" className="h-24 w-24 rounded-full object-cover ring-2 ring-gold" />
              <p className="mt-4 font-medium">Finding your photos</p>
              <p className="text-sm text-muted">{state.note}</p>
            </div>
          )}
          {state.step === "error" && (
            <div className="fade-in mx-auto mt-8 max-w-sm text-center" role="alert">
              <img src={state.selfie} alt="Your photo" className="mx-auto h-24 w-24 rounded-full object-cover opacity-70" />
              <p className="mt-4">{state.error}</p>
              <Start onPick={find} sample={event.sample} again />
            </div>
          )}
        </section>
      ) : (
        <Results state={state} event={event} name={name} onOpen={setOpen} onReset={() => setState({ step: "start" })} />
      )}

      {open && <Lightbox photos={state.photos} index={open.i} name={name} onClose={() => setOpen(null)} />}
      {event.sample && <p className="mt-16 px-5 text-center text-xs text-muted/70">Sample photos by Camera Treasure on Pexels (free licence). Names are fictional.</p>}
    </main>
  );
}

function Start({ onPick, sample, again }) {
  const pick = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) onPick(f); };
  return (
    <div className="mx-auto mt-8 max-w-sm text-center">
      {!again && <p className="text-paper/90">Take a quick selfie and we&apos;ll show you every photo you appear in.</p>}
      <label className={`${btnGold} mt-5 w-full cursor-pointer py-3.5 text-lg`}>
        <Icon d={icons.camera} /> {again ? "Try another selfie" : "Take a selfie"}
        <input type="file" accept="image/*" capture="user" className="sr-only" onChange={pick} />
      </label>
      <label className={`${btnLine} mt-3 w-full cursor-pointer`}>
        <Icon d={icons.upload} className="h-4 w-4" /> Upload a photo instead
        <input type="file" accept="image/*" className="sr-only" onChange={pick} />
      </label>
      <p className="mt-4 flex items-start justify-center gap-2 text-left text-xs text-muted">
        <Icon d={icons.lock} className="h-4 w-4 shrink-0" />
        Your selfie stays on your phone. Only a face code (a list of numbers) is compared with the gallery.
      </p>
      {sample && (
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-sm text-muted">No selfie handy? Try it as one of the couple:</p>
          <div className="mt-3 flex justify-center gap-6">
            {DEMO_GUESTS.map(([n, src]) => (
              <button key={n} onClick={() => onPick(src)} className="group flex flex-col items-center gap-1.5 text-sm">
                <img src={src} alt="" className="h-16 w-16 rounded-full object-cover ring-1 ring-line transition group-hover:ring-2 group-hover:ring-gold" />
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Results({ state, event, name, onOpen, onReset }) {
  const [zipping, setZipping] = useState(false);
  const n = state.photos.length;
  return (
    <section className="fade-in px-5">
      <div className="flex items-center gap-4">
        <img src={state.selfie} alt="Your selfie" className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-gold" />
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{n ? `${n} ${n === 1 ? "photo" : "photos"} found` : "No photos found yet"}</h1>
          <p className="text-sm text-muted">{event.name} · <button onClick={onReset} className="underline underline-offset-2 hover:text-paper">Not you? Try again</button></p>
        </div>
      </div>
      {!n && (
        <p className="mt-6 max-w-md text-paper/80">
          The photographer may still be uploading. Try again later, or use a clear, front-facing selfie in good light.
        </p>
      )}
      <ul className="mt-6 columns-2 gap-3 sm:columns-3 lg:columns-4">
        {state.photos.map((p, i) => (
          <li key={p.id} className="mb-3 break-inside-avoid">
            <button onClick={() => onOpen({ i })} className="block w-full overflow-hidden rounded-xl bg-raise">
              <img src={p.src} alt={`Photo ${i + 1}`} loading="lazy" style={{ aspectRatio: `${p.w}/${p.h}` }} className="w-full transition-opacity hover:opacity-90" />
            </button>
          </li>
        ))}
      </ul>
      {n > 0 && (
        <div className="fixed inset-x-0 bottom-0 border-t border-line bg-night/95 px-5 py-3 backdrop-blur sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:text-center">
          <button disabled={zipping} onClick={async () => { setZipping(true); await downloadZip(state.photos, name).finally(() => setZipping(false)); }} className={`${btnGold} w-full py-3 sm:w-auto`}>
            <Icon d={icons.download} /> {zipping ? "Preparing zip…" : `Download all ${n} (zip)`}
          </button>
        </div>
      )}
    </section>
  );
}

function Lightbox({ photos, index, name, onClose }) {
  const [i, setI] = useState(index);
  const p = photos[i];
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((x) => Math.min(x + 1, photos.length - 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(x - 1, 0));
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [photos.length, onClose]);

  return (
    <div className="fade-in fixed inset-0 z-20 flex flex-col bg-black/95" role="dialog" aria-modal="true" aria-label={`Photo ${i + 1} of ${photos.length}`}>
      <div className="flex items-center justify-between px-4 py-3 text-sm">
        <span className="num text-muted">{i + 1} / {photos.length}</span>
        <div className="flex items-center gap-2">
          <button onClick={() => downloadPhoto(p, name)} className={`${btnLine} py-2 text-sm`}><Icon d={icons.download} className="h-4 w-4" /> Download</button>
          <button onClick={onClose} aria-label="Close" className="p-2 text-muted hover:text-paper"><Icon d={icons.close} /></button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-4">
        <img src={p.src} alt={`Photo ${i + 1}`} className="max-h-full max-w-full rounded object-contain" />
        {i > 0 && <button onClick={() => setI(i - 1)} aria-label="Previous photo" className="absolute inset-y-0 left-0 w-1/4" />}
        {i < photos.length - 1 && <button onClick={() => setI(i + 1)} aria-label="Next photo" className="absolute inset-y-0 right-0 w-1/4" />}
      </div>
    </div>
  );
}
