// Shared class strings. Plain module (no "use client") so server components can use them too.
export const btn = "inline-flex items-center justify-center gap-2 rounded-[3px] px-5 py-2.5 text-sm font-medium transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";
export const btnBone = `${btn} bg-bone text-black hover:bg-white`;
export const btnLine = `${btn} border border-bone/25 text-bone hover:border-bone/70`;
export const input = "w-full rounded-[3px] border border-edge bg-transparent px-4 py-3 text-bone outline-none transition placeholder:text-ash/60 focus:border-bone/50";
export const meta = "font-mono text-[11px] tracking-wide text-ash"; // frame numbers, counts, dates
export const hair = "border border-edge"; // hairline frame instead of a card
