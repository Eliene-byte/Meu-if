import { useEffect, useRef } from "react";
import {
  IconArrowUp,
  IconChevronDown,
  IconMic,
  IconPlus,
  IconStop,
  IconTools,
  IconWaveform,
} from "./Icons";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onStop: () => void;
  streaming: boolean;
  placeholder?: string;
  onPickChip?: (text: string) => void;
  showChips?: boolean;
}

const CHIPS = [
  { label: "Criar imagem", icon: "🎨" },
  { label: "Analisar dados", icon: "📊" },
  { label: "Fazer um plano", icon: "🗺️" },
  { label: "Resumir texto", icon: "📝" },
  { label: "Escrever código", icon: "⌨️" },
  { label: "Mais", icon: "⋯" },
];

export function Composer({
  value,
  onChange,
  onSend,
  onStop,
  streaming,
  placeholder = "Pergunte qualquer coisa",
  onPickChip,
  showChips = false,
}: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const hasText = value.trim().length > 0;

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  }, [value]);

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (hasText && !streaming) onSend();
    }
  };

  return (
    <div className="w-full">
      {showChips && (
        <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
          {CHIPS.map((c, i) => (
            <button
              key={c.label}
              onClick={() => onPickChip?.(c.label)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border border-token-stroke px-3 py-1.5 text-[13px] font-medium text-token-text transition-colors hover:bg-token-element ${
                i === CHIPS.length - 1 ? "text-text-secondary" : ""
              }`}
            >
              <span className="text-[14px] leading-none">{c.icon}</span>
              {c.label}
              {i === CHIPS.length - 1 && (
                <IconChevronDown width={14} height={14} />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="relative rounded-[26px] border border-token-stroke-soft bg-token-element shadow-[0_2px_12px_rgba(0,0,0,0.08)] transition-shadow focus-within:border-token-stroke">
        <textarea
          ref={taRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          placeholder={placeholder}
          aria-label="Enviar mensagem"
          className="scrollbar-thin block max-h-[200px] w-full resize-none bg-transparent px-4 pb-1 pt-3.5 text-[16px] leading-6 text-token-text outline-none placeholder:text-text-tertiary"
        />

        <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1.5">
          <div className="flex items-center gap-1">
            <button
              aria-label="Anexar arquivo"
              className="grid h-9 w-9 place-items-center rounded-full text-token-text transition-colors hover:bg-token-element-hover"
            >
              <IconPlus />
            </button>

            <button className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[14px] font-medium text-token-text transition-colors hover:bg-token-element-hover">
              <IconTools width={19} height={19} />
              <span className="hidden sm:inline">Ferramentas</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              aria-label="Ditar"
              className="grid h-9 w-9 place-items-center rounded-full text-token-text transition-colors hover:bg-token-element-hover"
            >
              <IconMic />
            </button>

            {streaming ? (
              <button
                onClick={onStop}
                aria-label="Parar de gerar"
                className="grid h-9 w-9 place-items-center rounded-full bg-token-text text-token-main transition-transform active:scale-95"
              >
                <IconStop width={18} height={18} />
              </button>
            ) : (
              <>
                <button
                  aria-label="Modo de voz"
                  className="grid h-9 w-9 place-items-center rounded-full text-token-text transition-colors hover:bg-token-element-hover"
                >
                  <IconWaveform />
                </button>
                <button
                  onClick={onSend}
                  disabled={!hasText}
                  aria-label="Enviar"
                  className={`grid h-9 w-9 place-items-center rounded-full transition-all active:scale-95 ${
                    hasText
                      ? "bg-token-text text-token-main"
                      : "cursor-not-allowed bg-[#676767] text-[#b4b4b4] dark:bg-[#424242] dark:text-[#8f8f8f]"
                  }`}
                >
                  <IconArrowUp width={19} height={19} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-center text-[12px] text-text-tertiary">
        A IA pode cometer erros. Considere verificar informações importantes.
      </p>
    </div>
  );
}
