import type { Chat } from "../types";

const KEY = "meu-if:chats:v1";
const THEME_KEY = "meu-if:theme";
const MODEL_KEY = "meu-if:model";

export function loadChats(): Chat[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Chat[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveChats(chats: Chat[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(chats.slice(0, 200)));
  } catch {
    /* quota / private mode — silently ignore */
  }
}

export function loadTheme(): "dark" | "light" {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia?.("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

export function saveTheme(t: "dark" | "light") {
  localStorage.setItem(THEME_KEY, t);
}

export function loadModel(): string | null {
  return localStorage.getItem(MODEL_KEY);
}

export function saveModel(id: string) {
  localStorage.setItem(MODEL_KEY, id);
}
