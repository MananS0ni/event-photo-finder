import Link from "next/link";
import { Aperture, DemoButton, Logo } from "@/components/ui";
import { btnLine, meta } from "@/components/styles";

const steps = [
  ["Upload the gallery", "Drop in the event photos. The app finds every face and remembers it. Hundreds of photos, no tagging by hand.", "12153938"],
  ["Share one QR", "Put the QR on table cards or send the link on WhatsApp. Guests open it on their phone, no app to install.", "12153940"],
  ["Guests take a selfie", "In a few seconds they see only the photos they are in, and save one or all of them.", "12153966"],
];

const features = [
  ["Your brand on every gallery", "Your logo and studio name at the top of the guest page. Guests remember who took the photos."],
  ["Faces found automatically", "Group shots, candids and close-ups. You see the faces it found on every photo."],
  ["Private by design", "The guest's selfie never leaves their phone. Only a face code is compared, and guests can't browse other people's photos."],
  ["See what guests do", "Photos, faces and guest searches per event, so you know the gallery is being used."],
  ["Download in one tap", "Single photos or all of them as one zip, at full gallery quality."],
  ["No monthly AI bill", "Face matching runs in the browser with open-source models. No per-photo API fees."],
];

// A strip of the sample shoot, like a contact sheet.
const strip = ["12153933", "12153955", "12153939", "12153962", "12153936", "12153944", "12153960", "12153957"];

export default function Home() {
  return (
    <>
      <header className="flex w-full items-center justify-between border-b border-edge px-5 py-4 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-6 text-sm">
          <a href="#how" className="hidden text-ash hover:text-bone sm:inline">How it works</a>
          <Link href="/login" className="text-ash hover:text-bone">Log in</Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="px-5 pt-14 pb-12 sm:px-8 lg:pt-20">
          <div className="rise mx-auto max-w-5xl text-center">
            <p className={meta}>For wedding & event photographers</p>
            <h1 className="mt-5 font-display text-[3.4rem] leading-[0.92] font-light tracking-tight sm:text-[6.5rem]">Every guest finds their photos with <em>one selfie.</em></h1>
            <p className="mx-auto mt-7 max-w-xl text-lg text-ash">
              Upload the event gallery once. Guests scan a QR, take a selfie and get only the photos they appear in. No more scrolling through 800 photos to find three.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <DemoButton className="px-6 py-3">Try the photographer demo</DemoButton>
              <Link href="/e/riya-kabir" className={`${btnLine} px-6 py-3`}>Try it as a guest</Link>
            </div>
            <p className={`${meta} mt-4`}>Sample wedding · free-licence photos · fictional studio</p>
          </div>
        </section>

        <div className="flex gap-2 overflow-hidden border-y border-edge py-4">
          {strip.map((id, i) => (
            <figure key={id} className="w-56 shrink-0 sm:w-64">
              <img src={`/sample/${id}.jpg`} alt="" className="develop aspect-[4/5] w-full object-cover" style={{ animationDelay: `${i * 140}ms` }} />
              <figcaption className={`${meta} mt-1.5 flex justify-between`}><span>{String(i + 1).padStart(2, "0")}</span>{i === 0 && <span className="text-amber">match</span>}</figcaption>
            </figure>
          ))}
        </div>

        <section id="how" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <h2 className="font-display text-6xl font-light">How it works</h2>
          <ol className="mt-12 grid gap-12 md:grid-cols-3">
            {steps.map(([t, d, img], i) => (
              <li key={t}>
                <img src={`/sample/${img}.jpg`} alt="" className="aspect-[4/3] w-full object-cover" />
                <p className={`${meta} mt-5`}>{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 font-display text-3xl font-light">{t}</h3>
                <p className="mt-2 text-ash">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <h2 className="font-display text-6xl font-light">Built for photographers</h2>
          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([t, d]) => (
              <div key={t} className="border-t border-edge pt-5">
                <h3>{t}</h3>
                <p className="mt-1 text-ash">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden border-t border-edge">
          <img src="/sample/12153962.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-20 sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 className="font-display text-5xl font-light">See it with a real gallery</h2>
              <p className="mt-2 text-bone/75">Open the sample wedding, upload your own photos, try a selfie.</p>
            </div>
            <DemoButton className="px-6 py-3">Try the demo</DemoButton>
          </div>
        </section>
      </main>

      <footer className="border-t border-edge">
        <div className={`${meta} mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 sm:px-8`}>
          <span className="flex items-center gap-2"><Aperture className="h-3.5 w-3.5 text-amber" /> Event Photo Finder</span>
          <span>Sample photos: Camera Treasure on Pexels</span>
        </div>
      </footer>
    </>
  );
}
