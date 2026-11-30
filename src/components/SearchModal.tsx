import { useEffect, useMemo, useRef, useState } from "react";
import type { Chat } from "../types";
import { bucketLabel } from "../lib/util";
import { IconChats, IconSearch } from "./Icons";

export function SearchModal({
  chats,
  onClose,
  onSelect,
}: {
  chats: Chat[];
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = needle
      ? chats.filter(
          (c) =>
            c.title.toLowerCase().includes(needle) ||
            c.messages.some((m) => m.content.toLowerCase().includes(needle))
        )
      : chats;
    return list.slice(0, 30);
  }, [chats, q]);

  useEffect(() => setCursor(0), [q]);

  const choose = (i: number) => {
    const c = results[i];
    if (c) {
      onSelect(c.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div className="animate-overlay-in absolute inset-0 bg-overlay" onClick={onClose} />
      <div className="animate-pop-in relative w-full max-w-[620px] overflow-hidden rounded-2xl border border-token-stroke bg-token-sidebar shadow-2xl">
        <div className="flex items-center gap-3 border-b border-token-stroke-soft px-4">
          <IconSearch width={19} height={19} className="shrink-0 text-text-tertiary" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((c) => Math.min(c + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(c - 1, 0));
              }
              if (e.key === "Enter") choose(cursor);
            }}
            placeholder="Pesquisar conversas…"
            className="h-14 w-full bg-transparent text-[16px] text-token-text outline-none placeholder:text-text-tertiary"
          />
        </div>

        <div className="scrollbar-thin max-h-[52vh] overflow-y-auto py-2">
          {results.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <IconChats width={22} height={22} className="text-text-tertiary" />
              <p className="text-[14px] text-text-secondary">
                Nenhuma conversa encontrada
              </p>
            </div>
          )}

          {results.map((c, i) => (
            <button
              key={c.id}
              onMouseEnter={() => setCursor(i)}
              onClick={() => choose(i)}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                i === cursor ? "bg-token-sidebar-hover" : ""
              }`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-token-stroke text-text-secondary">
                <IconChats width={16} height={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium text-token-text">
                  {c.title}
                </span>
                <span className="block truncate text-[12px] text-text-tertiary">
                  {c.messages[c.messages.length - 1]?.content.slice(0, 80) ||
                    "Sem mensagens"}
                </span>
              </span>
              <span className="shrink-0 text-[12px] text-text-tertiary">
                {bucketLabel(c.updatedAt)}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-token-stroke-soft px-4 py-2 text-[12px] text-text-tertiary">
          <span>↑↓ navegar · ↵ abrir · esc fechar</span>
          <span>{results.length} resultado(s)</span>
        </div>
      </div>
    </div>
  );
}
