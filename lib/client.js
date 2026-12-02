"use client";
import { useEffect, useState } from "react";
import { zipSync } from "fflate";

export async function post(url, body) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401) location.href = "/login";
  if (!r.ok) throw Object.assign(new Error(data.error || "Something went wrong"), { status: r.status });
  return data;
}

export const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export function saveBlob(blob, name) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// One photo: fetch then save, so the file gets a proper name (works for /sample and /api/photo urls).
export async function downloadPhoto(p, prefix) {
  saveBlob(await (await fetch(p.src)).blob(), `${prefix}-${p.id}.jpg`);
}

// All photos in one zip (stored, not recompressed: JPEGs don't shrink).
export async function downloadZip(photos, name) {
  const files = {};
  await Promise.all(photos.map(async (p, i) => { files[`${name}-${String(i + 1).padStart(2, "0")}.jpg`] = new Uint8Array(await (await fetch(p.src)).arrayBuffer()); }));
  saveBlob(new Blob([zipSync(files, { level: 0 })], { type: "application/zip" }), `${name}.zip`);
}

// Owner dashboard data. Returns [data, setData]; owner POSTs return the full data again.
export function useStudio() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch("/api/studio", { cache: "no-store" }).then((r) => (r.status === 401 ? (location.href = "/login") : r.json().then(setData)));
  }, []);
  return [data, setData];
}
