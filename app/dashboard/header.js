"use client";
import { Logo, StudioMark } from "@/components/ui";

export function Header({ studio }) {
  async function logout() {
    await fetch("/api/login", { method: "DELETE" });
    location.href = "/";
  }
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo href="/dashboard" />
        <div className="flex items-center gap-3 text-sm">
          <StudioMark studio={studio} className="h-8 w-8" />
          <span className="hidden sm:inline">{studio.name}</span>
          <button onClick={logout} className="text-muted hover:text-paper">Log out</button>
        </div>
      </div>
    </header>
  );
}
