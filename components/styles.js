// Shared class strings. Plain module (no "use client") so server components can use them too.
export const btn = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-medium transition-colors disabled:opacity-50";
export const btnGold = `${btn} bg-gold text-night hover:bg-gold-light`;
export const btnLine = `${btn} border border-paper/25 text-paper hover:border-gold/60 hover:text-gold`;
export const input = "w-full rounded-xl border border-line bg-panel px-4 py-3 text-paper outline-none placeholder:text-muted/70 focus:border-gold focus:ring-2 focus:ring-gold/20";
export const card = "rounded-2xl border border-line bg-panel";
