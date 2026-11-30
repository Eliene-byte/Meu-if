export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

/** Group label used in the sidebar: Hoje / Ontem / Últimos 7 dias ... */
export function bucketLabel(ts: number): string {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const day = 86_400_000;
  const diffDays = Math.floor((startOfToday - ts) / day);

  if (ts >= startOfToday) return "Hoje";
  if (diffDays <= 0) return "Ontem";
  if (diffDays < 7) return "Últimos 7 dias";
  if (diffDays < 30) return "Últimos 30 dias";

  const year = new Date(ts).getFullYear();
  if (year === now.getFullYear()) return "Este ano";
  return String(year);
}

export const BUCKET_ORDER = [
  "Hoje",
  "Ontem",
  "Últimos 7 dias",
  "Últimos 30 dias",
  "Este ano",
];

export function titleFrom(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "Nova conversa";
  const words = clean.split(" ");
  const head = words.slice(0, 8).join(" ");
  return (head.length > 46 ? head.slice(0, 46).trimEnd() + "…" : head) ||
    "Nova conversa";
}
