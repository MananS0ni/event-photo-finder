import Link from "next/link";
import { Aperture, DemoButton, Logo } from "@/components/ui";
import { btnLine } from "@/components/styles";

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

const phone = ["12153933", "12153944", "12153939", "12153960", "12153955", "12153958"];

export default function Home() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-6 text-sm">
          <a href="#how" className="hidden text-stone hover:text-ink sm:inline">How it works</a>
          <Link href="/login" className="text-stone hover:text-ink">Log in</Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-8 pb-20 lg:grid-cols-[1.1fr_1fr] lg:pt-14">
          <div className="rise">
            <p className="text-sm font-medium text-marigold-deep">For wedding & event photographers</p>
            <h1 className="mt-4 font-display text-[3.4rem] leading-[0.95] font-medium tracking-tight sm:text-[5.5rem]">Every guest finds their photos with <em>one selfie.</em></h1>
            <p className="mt-6 max-w-lg text-lg text-stone">
              Upload the event gallery once. Guests scan a QR, take a selfie and get only the photos they appear in. No more scrolling through 800 photos to find three.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <DemoButton className="px-6 py-3">Try the photographer demo</DemoButton>
              <Link href="/e/riya-kabir" className={`${btnLine} px-6 py-3`}>Try it as a guest</Link>
            </div>
            <p className="mt-4 text-sm text-stone/80">Sample wedding with free-licence photos and a fictional studio.</p>
          </div>

          {/* The guest's view, in a phone. */}
          <div className="relative mx-auto w-full max-w-[22rem]">
            <img src="/sample/12153957.jpg" alt="" className="absolute -top-6 -left-24 hidden aspect-[3/4] w-44 -rotate-6 rounded-2xl object-cover shadow-xl lg:block" />
            <img src="/sample/12153936.jpg" alt="" className="absolute -right-20 bottom-10 hidden aspect-[3/4] w-40 rotate-6 rounded-2xl object-cover shadow-xl lg:block" />
            <div className="relative rounded-[2.6rem] bg-night p-2.5 shadow-[0_40px_80px_-30px_rgba(20,17,14,0.6)]">
              <div className="overflow-hidden rounded-[2.1rem] bg-ivory">
                <div className="flex items-center gap-3 px-4 pt-6 pb-3">
                  <img src="/guests/bride.jpg" alt="" className="h-12 w-12 rounded-full object-cover ring-2 ring-marigold ring-offset-2 ring-offset-ivory" />
                  <div>
                    <p className="text-[10px] font-medium text-stone">Riya & Kabir&apos;s Wedding</p>
                    <p className="font-display text-2xl leading-none font-medium">19 photos of you</p>
                  </div>
                </div>
                <div className="columns-2 gap-1.5 px-2 pb-2">
                  {phone.map((id, i) => <img key={id} src={`/sample/${id}.jpg`} alt="" className={`mb-1.5 w-full rounded-lg object-cover ${i % 3 ? "aspect-[3/4]" : "aspect-[4/3]"}`} />)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <h2 className="font-display text-5xl font-medium">How it works</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {steps.map(([t, d, img], i) => (
                <li key={t}>
                  <img src={`/sample/${img}.jpg`} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                  <p className="mt-5 font-display text-xl text-marigold-deep italic">Step {i + 1}</p>
                  <h3 className="mt-1 text-lg font-medium">{t}</h3>
                  <p className="mt-1 text-stone">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-5xl font-medium">Built for photographers</h2>
          <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([t, d]) => (
              <div key={t} className="border-t border-line pt-5">
                <h3 className="font-medium">{t}</h3>
                <p className="mt-1 text-stone">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="relative overflow-hidden rounded-3xl bg-night px-8 py-14 text-ivory sm:px-12">
            <img src="/sample/12153962.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-4xl font-medium">See it with a real gallery</h2>
                <p className="mt-1 text-ivory/75">Open the sample wedding, upload your own photos, try a selfie.</p>
              </div>
              <DemoButton className="bg-ivory! px-6 py-3 text-ink! hover:bg-white!">Try the demo</DemoButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-stone">
          <span className="flex items-center gap-2"><Aperture className="h-4 w-4 text-marigold" /> Event Photo Finder</span>
          <span>Sample photos: Camera Treasure on Pexels</span>
        </div>
      </footer>
    </>
  );
}
