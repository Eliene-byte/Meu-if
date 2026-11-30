import { useEffect, useRef, useState } from "react";
import { MODELS, type ModelId } from "../types";
import {
  IconBolt,
  IconBrain,
  IconCheck,
  IconChevronDown,
  IconDots,
  IconGhost,
  IconShare,
  IconSidebar,
  IconSparkles,
} from "./Icons";

const MODEL_ICON: Record<ModelId, React.ReactNode> = {
  "if5-auto": <IconBolt width={18} height={18} />,
  "if5-thinking": <IconBrain width={18} height={18} />,
  "if5-pro": <IconSparkles width={18} height={18} />,
};

interface Props {
  model: ModelId;
  onModel: (m: ModelId) => void;
  onOpenSidebar: () => void;
  sidebarHidden: boolean;
  temporary: boolean;
  onToggleTemporary: () => void;
}

export function TopBar({
  model,
  onModel,
  onOpenSidebar,
  sidebarHidden,
  temporary,
  onToggleTemporary,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = MODELS.find((m) => m.id === model) ?? MODELS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 bg-token-main px-2 sm:px-3">
      <div className="flex min-w-0 items-center gap-1">
        {/* mobile: always available */}
        <button
          onClick={onOpenSidebar}
          aria-label="Abrir barra lateral"
          className="grid place-items-center rounded-lg p-2 text-text-secondary transition-colors hover:bg-token-element hover:text-token-text md:hidden"
        >
          <IconSidebar />
        </button>
        {/* desktop: only when the rail is collapsed */}
        {sidebarHidden && (
          <button
            onClick={onOpenSidebar}
            aria-label="Abrir barra lateral"
            className="hidden place-items-center rounded-lg p-2 text-text-secondary transition-colors hover:bg-token-element hover:text-token-text md:grid"
          >
            <IconSidebar />
          </button>
        )}

        <div ref={ref} className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[16px] font-semibold transition-colors ${
              temporary
                ? "text-text-secondary"
                : "text-token-text hover:bg-token-element"
            }`}
          >
            <span className="truncate">
              {temporary ? "Conversa temporária" : current.name}
            </span>
            <IconChevronDown
              width={16}
              height={16}
              className={`shrink-0 text-text-secondary transition-transform duration-150 ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>

          {open && (
            <div className="animate-pop-in absolute left-0 top-11 z-50 w-[300px] overflow-hidden rounded-2xl border border-token-stroke bg-token-sidebar py-1.5 shadow-2xl">
              <div className="px-3 pb-1.5 pt-1 text-[12px] font-medium uppercase tracking-wide text-text-tertiary">
                Modelos
              </div>
              {MODELS.map((m) => {
                const selected = m.id === model;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      onModel(m.id);
                      setOpen(false);
                    }}
                    className={`flex w-full items-start gap-3 px-3 py-2 text-left transition-colors ${
                      selected ? "bg-token-sidebar-hover" : "hover:bg-token-sidebar-hover"
                    }`}
                  >
                    <span className="mt-0.5 shrink-0 text-text-secondary">
                      {MODEL_ICON[m.id]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[15px] font-medium text-token-text">
                          {m.name}
                        </span>
                        {m.badge && (
                          <span className="rounded border border-token-stroke px-1.5 py-px text-[10px] font-medium text-text-secondary">
                            {m.badge}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] text-text-secondary">
                        {m.description}
                      </span>
                    </span>
                    {selected && (
                      <IconCheck width={17} height={17} className="mt-1 shrink-0 text-token-text" />
                    )}
                  </button>
                );
              })}
              <div className="my-1.5 h-px bg-token-stroke-soft" />
              <button
                onClick={() => {
                  onToggleTemporary();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-token-sidebar-hover"
              >
                <IconGhost width={18} height={18} className="shrink-0 text-text-secondary" />
                <span className="flex-1 text-[15px] text-token-text">
                  Conversa temporária
                </span>
                <span
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                    temporary ? "bg-[#10a37f]" : "bg-token-element"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                      temporary ? "left-[18px]" : "left-0.5"
                    }`}
                  />
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          aria-label="Compartilhar"
          className="hidden items-center gap-1.5 rounded-full border border-token-stroke px-3 py-1.5 text-[13px] font-medium text-token-text transition-colors hover:bg-token-element sm:flex"
        >
          <IconShare width={16} height={16} />
          Compartilhar
        </button>
        <button
          onClick={onToggleTemporary}
          aria-label="Conversa temporária"
          className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-token-element hover:text-token-text sm:hidden"
        >
          <IconGhost />
        </button>
        <button
          aria-label="Mais opções"
          className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-token-element hover:text-token-text"
        >
          <IconDots />
        </button>
      </div>
    </header>
  );
}
