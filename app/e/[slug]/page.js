"use client";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { downloadPhoto, downloadZip, fmtDate, post } from "@/lib/client";
import { selfieFace, toCanvas } from "@/lib/face";
import { Aperture, Icon, StudioMark, btnInk, btnLight, btnLine, icons, label } from "@/components/ui";

const DEMO_GUESTS = [["Riya", "/guests/bride.jpg"], ["Kabir", "/guests/groom.jpg"]];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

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
      // Hold the scan on screen briefly so a fast match doesn't flash by.
      const [{ photos }] = await Promise.all([post(`/api/e/${slug}`, { d: face.d }), wait(1100)]);
      setState({ step: "results", selfie, photos });
      scrollTo(0, 0);
    } catch (err) {
      setState({ step: "error", selfie, error: err.message || "Something went wrong. Please try again." });
    }
  }

  if (!info) return <main className="grid flex-1 place-items-center bg-night"><Aperture className="breathe h-9 w-9 text-marigold" /></main>;
  if (!info.event) return <main className="grid flex-1 place-items-center px-6 text-center text-stone">{info.error}</main>;
  const { studio, event } = info;
  const name = event.slug;

  return (
    <main className="flex-1">
      {state.step === "results" ? (
        <Results state={state} studio={studio} event={event} name={name} onOpen={setOpen} onReset={() => setState({ step: "start" })} onPick={find} />
      ) : (
        <>
          <Hero studio={studio} event={event} />
          <section className="relative z-10 -mt-8 rounded-t-[2rem] bg-ivory px-5 pt-8 pb-10 sm:mx-auto sm:-mt-24 sm:max-w-md sm:rounded-[2rem] sm:px-8 sm:shadow-[0_30px_60px_-30px_rgba(20,17,14,0.45)]">
            {state.step === "error" ? (
              <div className="fade-in text-center" role="alert">
                <img src={state.selfie} alt="Your photo" className="mx-auto h-20 w-20 rounded-full object-cover opacity-80 grayscale" />
                <p className="mt-4 font-display text-2xl font-medium">Let&apos;s try that again</p>
                <p className="mt-1 text-stone">{state.error}</p>
                <Start onPick={find} sample={event.sample} again />
              </div>
            ) : <Start onPick={find} sample={event.sample} count={event.count} />}
          </section>
        </>
      )}

      {state.step === "working" && <Finding state={state} event={event} />}
      {open && <Lightbox photos={state.photos} index={open.i} name={name} onClose={() => setOpen(null)} />}
      <footer className="px-5 pt-6 pb-28 text-center text-xs text-stone/80 sm:pb-10">
        <p className="inline-flex items-center gap-1.5"><Aperture className="h-3.5 w-3.5 text-marigold" /> Event Photo Finder</p>
        {event.sample && <p className="mt-1">Sample photos by Camera Treasure on Pexels (free licence). Names are fictional.</p>}
      </footer>
    </main>
  );
}

function Hero({ studio, event }) {
  return (
    <header className="relative flex h-[66svh] min-h-[28rem] flex-col justify-between overflow-hidden bg-night text-ivory sm:h-[74vh]">
      {event.cover ? <img src={event.cover} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <Aperture className="absolute top-1/2 left-1/2 h-40 w-40 -translate-1/2 text-ivory/10" />}
      <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/15 to-night/50" />
      <div className="relative flex items-center gap-3 px-5 py-4 sm:px-10 sm:py-6">
        <StudioMark studio={studio} className="h-10 w-10" light />
        <div className="text-sm leading-tight">
          <p className="font-medium">{studio.name}</p>
          {studio.city && <p className="text-ivory/70">{studio.city}</p>}
        </div>
      </div>
      <div className="rise relative mx-auto w-full max-w-5xl px-5 pb-14 sm:pb-32 sm:text-center">
        <p className="text-sm tracking-wide text-ivory/80">{fmtDate(event.date)}</p>
        <h1 className="mt-2 font-display text-[2.9rem] leading-[0.95] font-medium sm:text-7xl">{event.name}</h1>
      </div>
    </header>
  );
}

function Start({ onPick, sample, again, count }) {
  const pick = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) onPick(f); };
  return (
    <div className={again ? "mt-6" : "fade-in"}>
      {!again && (
        <div className="text-center">
          <p className={label}>{count ? `${count} photos in this gallery` : "Gallery opens after the event"}</p>
          <h2 className="mt-2 font-display text-[2rem] leading-tight font-medium">Find every photo you&apos;re in</h2>
          <p className="mt-2 text-stone">Take a quick selfie. You&apos;ll see only the photos with you in them.</p>
        </div>
      )}
      <label className={`${btnInk} mt-6 w-full cursor-pointer py-4 text-base`}>
        <Icon d={icons.camera} /> {again ? "Try another selfie" : "Take a selfie"}
        <input type="file" accept="image/*" capture="user" className="sr-only" onChange={pick} />
      </label>
      <label className={`${btnLine} mt-2.5 w-full cursor-pointer py-3`}>
        <Icon d={icons.upload} className="h-4 w-4" /> Upload a photo instead
        <input type="file" accept="image/*" className="sr-only" onChange={pick} />
      </label>
      <p className="mt-4 flex items-start justify-center gap-2 text-left text-xs leading-relaxed text-stone">
        <Icon d={icons.lock} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Your selfie stays on your phone. Only a face code (a list of numbers) is compared with the gallery.
      </p>
      {sample && (
        <div className="mt-7 border-t border-line pt-6 text-center">
          <p className="text-sm text-stone">No selfie handy? Try it as one of the couple</p>
          <div className="mt-4 flex justify-center gap-8">
            {DEMO_GUESTS.map(([n, src]) => (
              <button key={n} onClick={() => onPick(src)} className="group flex flex-col items-center gap-2 text-sm font-medium">
                <img src={src} alt="" className="h-16 w-16 rounded-full object-cover ring-2 ring-line ring-offset-2 ring-offset-ivory transition group-hover:ring-marigold" />
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// "Finding you": full-screen scan over the selfie while the face is read and compared.
function Finding({ state, event }) {
  const steps = ["Reading your face", event.count ? `Looking through ${event.count} photos` : "Looking through the gallery"];
  return (
    <div className="fade-in fixed inset-0 z-30 grid place-items-center overflow-hidden bg-night px-6 text-ivory" role="status">
      {event.cover && <img src={event.cover} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl" />}
      <div className="relative flex flex-col items-center text-center">
        <div className="relative h-48 w-48">
          <svg viewBox="0 0 100 100" className="spin-slow absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)] text-marigold" aria-hidden="true">
            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 4" />
            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="40 262" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 overflow-hidden rounded-full ring-1 ring-ivory/20">
            <img src={state.selfie} alt="Your selfie" className="h-full w-full object-cover" />
            <span className="scan absolute inset-x-0 h-0.5 bg-marigold shadow-[0_0_18px_3px] shadow-marigold/70" />
          </div>
        </div>
        <p className="mt-10 font-display text-4xl font-medium">Finding you…</p>
        <ul className="mt-5 space-y-2 text-left text-sm">
          {steps.map((s, i) => {
            const done = state.phase > i + 1, now = state.phase === i + 1;
            return (
              <li key={s} className={`flex items-center gap-2.5 transition ${done || now ? "text-ivory" : "text-ivory/40"}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full ${done ? "bg-marigold text-night" : now ? "breathe border border-marigold" : "border border-ivory/30"}`}>
                  {done && <Icon d={icons.check} className="h-3 w-3" />}
                </span>
                {s}
              </li>
            );
          })}
        </ul>
        <p className="mt-6 h-4 text-xs text-ivory/50">{state.phase === 1 && state.note}</p>
      </div>
    </div>
  );
}

function Results({ state, studio, event, name, onOpen, onReset, onPick }) {
  const [zipping, setZipping] = useState(false);
  const n = state.photos.length;
  const zip = async () => { setZipping(true); await downloadZip(state.photos, name).finally(() => setZipping(false)); };
  return (
    <section className="fade-in">
      <header className="sticky top-0 z-10 border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <StudioMark studio={studio} className="h-8 w-8" />
            <p className="truncate text-sm font-medium">{studio.name}</p>
          </div>
          <button onClick={onReset} className="shrink-0 text-sm text-stone underline-offset-4 hover:text-ink hover:underline">Not you?</button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-5 pt-8 pb-6 sm:pt-12">
          <div className="flex items-center gap-4">
            <img src={state.selfie} alt="Your selfie" className="pop h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-marigold ring-offset-[3px] ring-offset-ivory sm:h-20 sm:w-20" />
            <div>
              <p className={label}>{event.name}</p>
              <h1 className="mt-1 font-display text-[2.25rem] leading-none font-medium sm:text-6xl">
                {n ? <><span className="num">{n}</span> {n === 1 ? "photo" : "photos"} of you</> : "No photos found yet"}
              </h1>
            </div>
          </div>
          {n > 0 && (
            <button disabled={zipping} onClick={zip} className={`${btnInk} px-6 py-3 max-sm:hidden`}>
              <Icon d={icons.download} /> {zipping ? "Preparing zip…" : `Download all ${n}`}
            </button>
          )}
        </div>

        {!n && (
          <div className="max-w-md pb-10">
            <p className="text-stone">The photographer may still be uploading. Try again later, or use a clear, front-facing selfie in good light.</p>
            <label className={`${btnInk} mt-6 cursor-pointer px-6 py-3`}>
              <Icon d={icons.camera} /> Try another selfie
              <input type="file" accept="image/*" capture="user" className="sr-only" onChange={(e) => { const f = e.target.files[0]; if (f) onPick(f); }} />
            </label>
          </div>
        )}

        <ul className="columns-2 gap-2.5 sm:columns-3 sm:gap-3 lg:columns-4">
          {state.photos.map((p, i) => (
            <li key={p.id} className="rise mb-2.5 break-inside-avoid sm:mb-3" style={{ animationDelay: `${Math.min(i * 70, 1100)}ms` }}>
              <button onClick={() => onOpen({ i })} className="group block w-full overflow-hidden rounded-xl bg-sand">
                <img src={p.src} alt={`Photo ${i + 1}`} loading="lazy" style={{ aspectRatio: `${p.w}/${p.h}` }} className="w-full transition duration-500 group-hover:scale-[1.03]" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {n > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-ivory via-ivory/95 to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:hidden">
          <button disabled={zipping} onClick={zip} className={`${btnInk} w-full py-3.5 text-base shadow-lg`}>
            <Icon d={icons.download} /> {zipping ? "Preparing zip…" : `Download all ${n} photos`}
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
    <div className="fade-in fixed inset-0 z-40 flex flex-col bg-night text-ivory" role="dialog" aria-modal="true" aria-label={`Photo ${i + 1} of ${photos.length}`}>
      <div className="flex items-center justify-between px-4 py-3 text-sm">
        <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ivory/10"><Icon d={icons.close} /></button>
        <span className="num text-ivory/60">{i + 1} / {photos.length}</span>
        <button onClick={() => downloadPhoto(p, name)} className={`${btnLight} py-2 text-sm`}><Icon d={icons.download} className="h-4 w-4" /> Save</button>
      </div>
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-2"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }}
      >
        <img key={p.id} src={p.src} alt={`Photo ${i + 1}`} className="fade-in max-h-full max-w-full rounded-lg object-contain" />
        {i > 0 && <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/10 hover:bg-ivory/20 sm:grid"><Icon d={icons.back} /></button>}
        {i < photos.length - 1 && <button onClick={() => go(1)} aria-label="Next photo" className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ivory/10 hover:bg-ivory/20 sm:grid"><Icon d={icons.next} /></button>}
      </div>
      <div className="flex gap-1.5 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
        {photos.map((x, k) => (
          <button key={x.id} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} className={`h-14 w-14 shrink-0 overflow-hidden rounded-md transition ${k === i ? "ring-2 ring-marigold" : "opacity-50 hover:opacity-80"}`}>
            <img src={x.src} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
