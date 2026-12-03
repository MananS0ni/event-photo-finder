// Shared class strings. Plain module (no "use client") so server components can use them too.
export const btn = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-medium transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";
export const btnInk = `${btn} bg-ink text-ivory hover:bg-ink/85`;
export const btnLine = `${btn} border border-ink/15 bg-card text-ink hover:border-ink/40`;
export const btnLight = `${btn} bg-ivory text-ink hover:bg-white`; // on photos / dark backgrounds
export const input = "w-full rounded-xl border border-line bg-card px-4 py-3 text-ink outline-none transition placeholder:text-stone/60 focus:border-ink/40 focus:ring-4 focus:ring-marigold/15";
export const card = "rounded-2xl border border-line bg-card";
export const label = "text-xs font-medium text-stone";
