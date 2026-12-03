"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/client";
import { btnBone } from "./styles";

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
  next: "M9 5l7 7-7 7",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  brush: "M14 4l6 6-8 8H6v-6zM4 20h4",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  check: "M5 12.5l4.5 4.5L19 7",
  plus: "M12 5v14M5 12h14",
  face: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 0 0 5 0",
};

export function Logo({ href = "/", className = "" }) {
  return (
    <Link href={href} className={`flex items-center gap-2 font-medium tracking-tight ${className}`}>
      <Aperture className="h-5 w-5 text-amber" />
      Event Photo Finder
    </Link>
  );
}

// Photographer branding shown on the guest gallery: uploaded logo or a monogram.
export function StudioMark({ studio, className = "h-10 w-10" }) {
  if (studio.logo) return <img src={studio.logo} alt="" className={`${className} shrink-0 rounded-full object-cover`} />;
  const initials = studio.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return <span className={`${className} grid shrink-0 place-items-center rounded-full border border-bone/30 font-display text-lg font-light italic`}>{initials}</span>;
}

// Viewfinder corner marks, laid over a photo or the selfie.
export function Brackets({ className = "border-bone/80", size = "h-5 w-5" }) {
  const c = `absolute ${size} ${className}`;
  return (
    <span aria-hidden="true">
      <span className={`${c} top-0 left-0 border-t border-l`} /><span className={`${c} top-0 right-0 border-t border-r`} />
      <span className={`${c} bottom-0 left-0 border-b border-l`} /><span className={`${c} right-0 bottom-0 border-r border-b`} />
    </span>
  );
}

export function DemoButton({ className = "", children = "Try the demo" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => { setBusy(true); await post("/api/login", { demo: true }); router.push("/dashboard"); }}
      className={`${btnBone} ${className}`}
    >
      {busy ? "Opening…" : children}
    </button>
  );
}

export { btn, btnBone, btnLine, hair, input, meta } from "./styles";
