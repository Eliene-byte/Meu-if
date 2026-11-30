import { useEffect, useRef } from "react";
import { cn } from "../lib/cn";
import {
  IconArrowUp,
  IconChart,
  IconChevronDown,
  IconCode,
  IconDots,
  IconDoc,
  IconImage,
  IconList,
  IconMic,
  IconPaperclip,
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
  onPickChip?: (label: string, prompt: string) => void;
  showChips?: boolean;
}

const CHIPS = [
  { label: "Criar imagem", Icon: IconImage, prompt: "Crie uma imagem de " },
  { label: "Analisar dados", Icon: IconChart, prompt: "Analise estes dados: " },
  { label: "Fazer um plano", Icon: IconList, prompt: "Me ajude a fazer um plano para " },
  { label: "Resumir texto", Icon: IconDoc, prompt: "Resuma o texto a seguir: " },
  { label: "Escrever código", Icon: IconCode, prompt: "Escreva um código em React para " },
  { label: "Mais", Icon: IconDots, prompt: "" },
];

const MAX_HEIGHT = 200;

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

  /* auto-resize up to 200px */
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = Math.min(ta.scrollHeight, MAX_HEIGHT) + "px";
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
          {CHIPS.map(({ label, Icon, prompt }) => (
            <button
              key={label}
              onClick={() => onPickChip?.(label, prompt)}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-token-stroke px-3 py-1.5 text-[13px] font-medium text-token-text transition-colors hover:bg-token-element"
            >
              <Icon width={16} height={16} className="text-text-secondary" />
              {label}
              {label === "Mais" && (
                <IconChevronDown width={14} height={14} className="text-text-secondary" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* floating input: rounded-3xl, #2f2f2f, no visible border in dark */}
      <div
        className={cn(
          "relative rounded-3xl border bg-token-element transition-colors",
          "border-token-stroke dark:border-transparent",
          "shadow-[0_2px_10px_rgba(0,0,0,0.06)] dark:shadow-none"
        )}
      >
        <textarea
          ref={taRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          placeholder={placeholder}
          aria-label="Enviar mensagem"
          className={cn(
            "scrollbar-thin block w-full resize-none bg-transparent",
            "px-5 pb-1.5 pt-3.5 text-[16px] leading-6 text-token-text outline-none",
            "placeholder:text-text-tertiary"
          )}
          style={{ maxHeight: MAX_HEIGHT }}
        />

        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1">
          <div className="flex items-center gap-1">
            <button
              aria-label="Anexar arquivo"
              className="grid h-9 w-9 place-items-center rounded-full text-token-text transition-colors hover:bg-token-element-hover"
            >
              <IconPaperclip />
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
                className="grid h-9 w-9 place-items-center rounded-full bg-[#0d0d0d] text-white transition-transform active:scale-95 dark:bg-white dark:text-black"
              >
                <IconStop width={16} height={16} />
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
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full transition-all active:scale-95",
                    hasText
                      ? "bg-[#0d0d0d] text-white dark:bg-white dark:text-black"
                      : "cursor-not-allowed bg-[#d7d7d7] text-[#8f8f8f] dark:bg-[#424242] dark:text-[#8f8f8f]"
                  )}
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
