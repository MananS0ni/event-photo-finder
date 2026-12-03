"use client";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { downloadPhoto, downloadZip, fmtDate, post } from "@/lib/client";
import { selfieFace, toCanvas } from "@/lib/face";
import { Aperture, Brackets, Icon, StudioMark, btnBone, btnLine, icons, meta } from "@/components/ui";

const DEMO_GUESTS = [["Riya", "/guests/bride.jpg"], ["Kabir", "/guests/groom.jpg"]];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n) => String(n).padStart(2, "0");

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
    setState({ step: "working", selfie, phase: 1, note: "Getting ready (first time takes a few seconds)…" });
    try {
      const c = await toCanvas(src, 800);
      const face = await selfieFace(c);
      if (face.error) return setState({ step: "error", selfie, error: face.error });
      setState({ step: "working", selfie, phase: 2, note: "Looking through the gallery…" });
      // Hold the viewfinder on screen briefly so a fast match doesn't flash by.
      const [{ photos }] = await Promise.all([post(`/api/e/${slug}`, { d: face.d }), wait(1200)]);
      setState({ step: "results", selfie, photos });
      scrollTo(0, 0);
    } catch (err) {
      setState({ step: "error", selfie, error: err.message || "Something went wrong. Please try again." });
    }
  }

  if (!info) return <main className="grid flex-1 place-items-center"><Aperture className="breathe h-8 w-8 text-amber" /></main>;
  if (!info.event) return <main className="grid flex-1 place-items-center px-6 text-center text-ash">{info.error}</main>;
  const { studio, event } = info;
  const name = event.slug;

  return (
    <main className="flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-edge px-5 py-3 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <StudioMark studio={studio} className="h-8 w-8" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm">{studio.name}</p>
            {studio.city && <p className={meta}>{studio.city}</p>}
          </div>
        </div>
        {state.step === "results"
          ? <button onClick={() => setState({ step: "start" })} className="shrink-0 text-sm text-ash underline-offset-4 hover:text-bone hover:underline">Not you?</button>
          : <span className={`${meta} num`}>{pad(event.count)} frames</span>}
      </header>

      {state.step === "results" ? (
        <Results state={state} event={event} name={name} onOpen={setOpen} onPick={find} />
      ) : (
        <div className="grid flex-1 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative aspect-[4/5] bg-film sm:aspect-[16/10] lg:aspect-auto">
            {event.cover ? <img src={event.cover} alt="" className="develop absolute inset-0 h-full w-full object-cover" /> : <Aperture className="absolute top-1/2 left-1/2 h-24 w-24 -translate-1/2 text-bone/10" />}
          </div>
          <section className="flex flex-col justify-center px-5 pt-7 pb-12 sm:px-10 lg:px-14">
            <div className="rise mx-auto w-full max-w-md">
              <p className={meta}>{fmtDate(event.date)}</p>
              <h1 className="mt-2 font-display text-[3.2rem] leading-[0.95] font-light sm:text-7xl">{event.name}</h1>
              {state.step === "error" ? (
                <div className="fade-in mt-8 flex items-start gap-4 border-l border-amber pl-4" role="alert">
                  <img src={state.selfie} alt="Your photo" className="h-16 w-12 shrink-0 object-cover grayscale" />
                  <div>
                    <p className="font-display text-2xl font-light">Let&apos;s try that again</p>
                    <p className="mt-1 text-sm text-ash">{state.error}</p>
                  </div>
                </div>
              ) : <p className="mt-5 text-ash">Take a quick selfie. You&apos;ll see only the photos you&apos;re in, out of {event.count || "all the"} frames.</p>}
              <Start onPick={find} sample={event.sample} again={state.step === "error"} />
            </div>
          </section>
        </div>
      )}

      {state.step === "working" && <Finding state={state} event={event} studio={studio} />}
      {open && <Lightbox photos={state.photos} index={open.i} name={name} onClose={() => setOpen(null)} />}
      <footer className={`${meta} border-t border-edge px-5 pt-4 pb-28 text-center sm:pb-5`}>
        <p className="inline-flex items-center gap-1.5"><Aperture className="h-3 w-3 text-amber" /> Event Photo Finder</p>
        {event.sample && <p className="mt-1">Sample photos by Camera Treasure on Pexels (free licence). Names are fictional.</p>}
      </footer>
    </main>
  );
}

function Start({ onPick, sample, again }) {
  const pick = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) onPick(f); };
  return (
    <div className="mt-8">
      <label className={`${btnBone} w-full cursor-pointer py-4 text-base`}>
        <Icon d={icons.camera} /> {again ? "Try another selfie" : "Take a selfie"}
        <input type="file" accept="image/*" capture="user" className="sr-only" onChange={pick} />
      </label>
      <label className={`${btnLine} mt-2 w-full cursor-pointer py-3`}>
        <Icon d={icons.upload} className="h-4 w-4" /> Upload a photo instead
        <input type="file" accept="image/*" className="sr-only" onChange={pick} />
      </label>
      <p className={`${meta} mt-4 flex items-start gap-2 leading-relaxed`}>
        <Icon d={icons.lock} className="mt-px h-3.5 w-3.5 shrink-0" />
        Your selfie stays on your phone. Only a face code (a list of numbers) is compared with the gallery.
      </p>
      {sample && (
        <div className="mt-8 border-t border-edge pt-5">
          <p className={meta}>No selfie handy? Try it as one of the couple</p>
          <div className="mt-3 flex gap-3">
            {DEMO_GUESTS.map(([n, src]) => (
              <button key={n} onClick={() => onPick(src)} className="group flex items-center gap-3 border border-edge p-1.5 pr-4 text-sm transition hover:border-bone/50">
                <img src={src} alt="" className="h-12 w-10 object-cover grayscale transition group-hover:grayscale-0" />
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// "Finding you": the selfie in a camera viewfinder, the focus box hunting, then locking on.
function Finding({ state, event, studio }) {
  const locked = state.phase === 2;
  const steps = ["Reading your face", event.count ? `Comparing with ${event.count} frames` : "Comparing with the gallery"];
  return (
    <div className="fade-in fixed inset-0 z-30 flex flex-col items-center justify-center bg-black px-6" role="status">
      <div className="relative">
        <div className="relative h-80 w-60 overflow-hidden bg-film">
          <img src={state.selfie} alt="Your selfie" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/25" />
          <span className="scan absolute inset-x-0 h-px bg-amber/80" />
          {/* crosshair + focus box */}
          <span className="absolute top-1/2 left-1/2 h-3 w-px -translate-1/2 bg-bone/70" />
          <span className="absolute top-1/2 left-1/2 h-px w-3 -translate-1/2 bg-bone/70" />
          <span key={locked ? "lock" : "hunt"} className={`absolute top-[22%] left-1/2 -ml-14 h-36 w-28 border ${locked ? "focus-lock border-amber" : "focus-hunt border-bone/80"}`} />
          <span className={`${meta} absolute top-2 left-3 text-bone/80`}>AF {locked ? "· locked" : "· searching"}</span>
          <span className={`${meta} num absolute top-2 right-3 text-bone/80`}>{pad(event.count)} fr</span>
          <span className={`${meta} absolute bottom-2 left-3 flex items-center gap-1.5 text-bone/80`}><span className={`h-1.5 w-1.5 rounded-full bg-amber ${locked ? "" : "breathe"}`} />{studio.name}</span>
        </div>
        <span className="absolute -inset-3"><Brackets size="h-6 w-6" className="border-bone/70" /></span>
      </div>
      <p className="mt-12 font-display text-5xl font-light">Finding you</p>
      <ol className="mt-5 space-y-1.5">
        {steps.map((s, i) => {
          const done = state.phase > i + 1, now = state.phase === i + 1;
          return (
            <li key={s} className={`${meta} flex items-center gap-3 ${done || now ? "text-bone" : ""}`}>
              <span className={done ? "text-amber" : ""}>{pad(i + 1)}</span>
              <span>{s}</span>
              <span className={done ? "text-amber" : now ? "breathe" : "opacity-0"}>{done ? "done" : "…"}</span>
            </li>
          );
        })}
      </ol>
      <p className={`${meta} mt-6 h-4 opacity-70`}>{state.phase === 1 && state.note}</p>
    </div>
  );
}

function Results({ state, event, name, onOpen, onPick }) {
  const [zipping, setZipping] = useState(false);
  const n = state.photos.length;
  const zip = async () => { setZipping(true); await downloadZip(state.photos, name).finally(() => setZipping(false)); };
  return (
    <section className="fade-in mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-5 pt-8 pb-6 sm:pt-12">
        <div className="flex items-end gap-4">
          <div className="relative shrink-0 p-1.5">
            <img src={state.selfie} alt="Your selfie" className="h-20 w-16 object-cover sm:h-24 sm:w-[4.5rem]" />
            <Brackets size="h-3 w-3" className="border-amber" />
          </div>
          <div>
            <p className={meta}>{event.name}</p>
            <h1 className="mt-1 font-display text-[2.3rem] leading-none font-light sm:text-7xl">
              {n ? <><span className="num">{n}</span> {n === 1 ? "frame" : "frames"} of you</> : "No frames found yet"}
            </h1>
          </div>
        </div>
        {n > 0 && (
          <button disabled={zipping} onClick={zip} className={`${btnBone} px-6 py-3 max-sm:hidden`}>
            <Icon d={icons.download} className="h-4 w-4" /> {zipping ? "Preparing zip…" : `Download all ${n}`}
          </button>
        )}
      </div>

      {!n && (
        <div className="max-w-md border-t border-edge pt-6 pb-12">
          <p className="text-ash">The photographer may still be uploading. Try again later, or use a clear, front-facing selfie in good light.</p>
          <label className={`${btnBone} mt-6 cursor-pointer px-6 py-3`}>
            <Icon d={icons.camera} /> Try another selfie
            <input type="file" accept="image/*" capture="user" className="sr-only" onChange={(e) => { const f = e.target.files[0]; if (f) onPick(f); }} />
          </label>
        </div>
      )}

      {/* Contact sheet: each match develops in like a print in the tray. */}
      <ul className="grid grid-cols-2 gap-x-2 gap-y-3 border-t border-edge pt-4 sm:grid-cols-3 sm:gap-x-3 lg:grid-cols-4">
        {state.photos.map((p, i) => (
          <li key={p.id}>
            <button onClick={() => onOpen({ i })} className="group block w-full text-left">
              <span className="block overflow-hidden bg-film">
                <img src={p.src} alt={`Photo ${i + 1}`} loading="lazy" style={{ animationDelay: `${Math.min(i * 160, 2400)}ms` }} className="develop aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
              </span>
              <span className={`${meta} mt-1 flex justify-between`}><span className="text-bone/80">{pad(i + 1)}</span><span className="opacity-0 transition group-hover:opacity-100">view</span></span>
            </button>
          </li>
        ))}
      </ul>

      {n > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-edge bg-black px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
          <button disabled={zipping} onClick={zip} className={`${btnBone} w-full py-3.5 text-base`}>
            <Icon d={icons.download} className="h-4 w-4" /> {zipping ? "Preparing zip…" : `Download all ${n} photos`}
          </button>
        </div>
      )}
    </section>
  );
}

function Lightbox({ photos, index, name, onClose }) {
  const [i, setI] = useState(index);
  const touch = useRef(null);
  const p = photos[i];
  const go = (d) => setI((x) => Math.min(Math.max(x + d, 0), photos.length - 1));
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [photos.length, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="fade-in fixed inset-0 z-40 flex flex-col bg-black" role="dialog" aria-modal="true" aria-label={`Photo ${i + 1} of ${photos.length}`}>
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center text-ash hover:text-bone"><Icon d={icons.close} /></button>
        <span className={`${meta} num`}>{pad(i + 1)} / {pad(photos.length)}</span>
        <button onClick={() => downloadPhoto(p, name)} className={`${btnBone} py-2`}><Icon d={icons.download} className="h-4 w-4" /> Save</button>
      </div>
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-2"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }}
      >
        <img key={p.id} src={p.src} alt={`Photo ${i + 1}`} className="fade-in max-h-full max-w-full object-contain" />
        {i > 0 && <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 place-items-center text-ash hover:text-bone sm:grid"><Icon d={icons.back} /></button>}
        {i < photos.length - 1 && <button onClick={() => go(1)} aria-label="Next photo" className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 place-items-center text-ash hover:text-bone sm:grid"><Icon d={icons.next} /></button>}
      </div>
      <div className="flex gap-1 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
        {photos.map((x, k) => (
          <button key={x.id} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} className={`h-14 w-11 shrink-0 overflow-hidden transition ${k === i ? "outline outline-1 outline-offset-2 outline-amber" : "opacity-40 hover:opacity-80"}`}>
            <img src={x.src} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
