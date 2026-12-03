"use client";
import Link from "next/link";
import { Icon, Logo, StudioMark, icons } from "@/components/ui";

async function logout() {
  await fetch("/api/login", { method: "DELETE" });
  location.href = "/";
}

// Photographer app frame: sidebar on desktop, slim top bar on phones.
export function Shell({ studio, children }) {
  return (
    <div className="flex flex-1 flex-col lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-card px-5 py-6 lg:flex">
        <Logo href="/dashboard" className="px-2" />
        <nav className="mt-10 space-y-1 text-[15px]">
          <Link href="/dashboard" className="flex items-center gap-3 rounded-xl bg-sand/70 px-3 py-2.5 font-medium"><Icon d={icons.grid} className="h-[18px] w-[18px]" /> Events</Link>
          <Link href="/dashboard#branding" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-stone transition hover:bg-sand/50 hover:text-ink"><Icon d={icons.brush} className="h-[18px] w-[18px]" /> Branding</Link>
        </nav>
        <div className="mt-auto rounded-2xl bg-ivory p-4">
          <div className="flex items-center gap-3">
            <StudioMark studio={studio} />
            <div className="min-w-0 leading-tight">
              <p className="font-medium">{studio.name}</p>
              <p className="truncate text-sm text-stone">{studio.city || "Studio"}</p>
            </div>
          </div>
          <button onClick={logout} className="mt-4 text-sm text-stone transition hover:text-ink">Log out</button>
        </div>
      </aside>
      <header className="sticky top-0 z-10 border-b border-line bg-ivory/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <Logo href="/dashboard" />
          <div className="flex items-center gap-3 text-sm">
            <StudioMark studio={studio} className="h-8 w-8" />
            <button onClick={logout} className="text-stone hover:text-ink">Log out</button>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
