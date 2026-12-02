"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/client";
import { btnGold } from "./styles";

export function Aperture({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M14.3 3.3 9.6 11.4M20.3 9.3H11M18.6 18.1 13.9 10M9.7 20.7l4.7-8.1M3.7 14.7H13M5.4 5.9l4.7 8.1" />
    </svg>
  );
}

export function Icon({ d, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
export const icons = {
  download: "M12 4v11m0 0-4-4m4 4 4-4M5 20h14",
  camera: "M4 8h3l1.5-2h7L17 8h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  upload: "M12 20V9m0 0-4 4m4-4 4 4M5 4h14",
  close: "M6 6l12 12M18 6 6 18",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  back: "M15 5l-7 7 7 7",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
};

export function Logo({ href = "/" }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-medium tracking-tight">
      <Aperture className="h-6 w-6 text-gold" />
      Event Photo Finder
    </Link>
  );
}

// Photographer branding shown on the guest gallery: uploaded logo or a monogram.
export function StudioMark({ studio, className = "h-10 w-10" }) {
  if (studio.logo) return <img src={studio.logo} alt="" className={`${className} rounded-full object-cover`} />;
  const initials = studio.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return <span className={`${className} grid shrink-0 place-items-center rounded-full border border-gold/60 font-display text-lg text-gold`}>{initials}</span>;
}

export function DemoButton({ className = "", children = "Try the demo" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => { setBusy(true); await post("/api/login", { demo: true }); router.push("/dashboard"); }}
      className={`${btnGold} ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

export { btn, btnGold, btnLine, card, input } from "./styles";
