"use client";
import Link from "next/link";
import { Logo, StudioMark, meta } from "@/components/ui";

async function logout() {
  await fetch("/api/login", { method: "DELETE" });
  location.href = "/";
}

// Photographer app frame: thin sidebar on desktop, one bar on phones. Minimal chrome, the photos lead.
export function Shell({ studio, children }) {
  return (
    <div className="flex flex-1 flex-col lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-edge px-6 py-7 lg:flex">
        <Logo href="/dashboard" />
        <nav className="mt-12 space-y-3 text-sm">
          <Link href="/dashboard" className="flex items-center justify-between text-bone"><span>Events</span><span className="h-px w-6 bg-amber" /></Link>
          <Link href="/dashboard#branding" className="block text-ash transition hover:text-bone">Branding</Link>
        </nav>
        <div className="mt-auto border-t border-edge pt-5">
          <div className="flex items-center gap-3">
            <StudioMark studio={studio} className="h-9 w-9" />
            <div className="min-w-0 leading-tight">
              <p className="text-sm">{studio.name}</p>
              <p className={meta}>{studio.city || "Studio"}</p>
            </div>
          </div>
          <button onClick={logout} className="mt-4 text-sm text-ash transition hover:text-bone">Log out</button>
        </div>
      </aside>
      <header className="sticky top-0 z-10 border-b border-edge bg-black lg:hidden">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <Logo href="/dashboard" />
          <div className="flex items-center gap-3 text-sm">
            <StudioMark studio={studio} className="h-8 w-8" />
            <button onClick={logout} className="text-ash hover:text-bone">Log out</button>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
