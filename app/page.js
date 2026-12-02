import Link from "next/link";
import { Aperture, DemoButton, Logo } from "@/components/ui";
import { btnLine } from "@/components/styles";

const steps = [
  ["Upload the gallery", "Drop in the event photos. The app finds every face and remembers it. Hundreds of photos, no tagging by hand."],
  ["Share one QR", "Put the QR on table cards or send the link on WhatsApp. Guests open it on their phone, no app to install."],
  ["Guests take a selfie", "In a few seconds they see only the photos they are in, and save one or all of them."],
];

const features = [
  ["Your brand on every gallery", "Your logo and studio name at the top of the guest page. Guests remember who took the photos."],
  ["Faces found automatically", "Group shots, candids and close-ups. You see the faces it found on every photo."],
  ["Private by design", "The guest's selfie never leaves their phone. Only a face code is compared, and guests can't browse other people's photos."],
  ["See what guests do", "Photos, faces and guest searches per event, so you know the gallery is being used."],
  ["Download in one tap", "Single photos or all of them as one zip, at full gallery quality."],
  ["No monthly AI bill", "Face matching runs in the browser with open-source models. No per-photo API fees."],
];

const mosaic = ["12153955", "12153939", "12153962", "12153936"];

export default function Home() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <nav className="flex items-center gap-5 text-sm">
          <a href="#how" className="hidden text-muted hover:text-paper sm:inline">How it works</a>
          <Link href="/login" className="text-muted hover:text-paper">Log in</Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-20 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div>
            <p className="text-sm tracking-wide text-gold">For wedding & event photographers</p>
            <h1 className="mt-3 font-display text-5xl leading-[1.05] font-semibold sm:text-7xl">Every guest finds their photos with one selfie.</h1>
            <p className="mt-6 max-w-lg text-lg text-paper/75">
              Upload the event gallery once. Guests scan a QR, take a selfie and instantly get only the photos they appear in. No more scrolling through 800 photos to find three.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <DemoButton className="px-6 py-3">Try the photographer demo</DemoButton>
              <Link href="/e/riya-kabir" className={`${btnLine} px-6 py-3`}>Try it as a guest</Link>
            </div>
            <p className="mt-4 text-sm text-muted">Demo uses a sample wedding with free-licence stock photos and a fictional studio.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {mosaic.map((id, i) => (
              <img key={id} src={`/sample/${id}.jpg`} alt="" className={`w-full rounded-2xl object-cover ${i % 2 ? "aspect-[4/5] translate-y-6" : "aspect-[4/5]"}`} />
            ))}
          </div>
        </section>

        <section id="how" className="border-y border-line bg-panel">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="font-display text-4xl font-semibold">How it works</h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {steps.map(([t, d], i) => (
                <li key={t}>
                  <span className="font-display text-5xl text-gold">{i + 1}</span>
                  <h3 className="mt-2 text-lg font-medium">{t}</h3>
                  <p className="mt-1 text-muted">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-display text-4xl font-semibold">Built for photographers</h2>
          <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([t, d]) => (
              <div key={t} className="border-t border-line pt-4">
                <h3 className="font-medium">{t}</h3>
                <p className="mt-1 text-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-gold/30 p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-3xl font-semibold">See it with a real gallery</h2>
              <p className="mt-1 text-muted">Open the sample wedding, upload your own photos, try a selfie.</p>
            </div>
            <DemoButton className="px-6 py-3">Try the demo</DemoButton>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-muted">
          <span className="flex items-center gap-2"><Aperture className="h-4 w-4 text-gold" /> Event Photo Finder</span>
          <span>Sample photos: Camera Treasure on Pexels</span>
        </div>
      </footer>
    </>
  );
}
