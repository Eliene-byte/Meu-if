import { useEffect, useRef, useState } from "react";
import type { Message } from "../types";
import { Markdown } from "./Markdown";
import {
  BrandMark,
  IconAlert,
  IconCheck,
  IconCopy,
  IconDots,
  IconPencil,
  IconRefresh,
  IconSpeaker,
  IconThumbDown,
  IconThumbUp,
} from "./Icons";

function ActionButton({
  label,
  onClick,
  children,
  active,
}: {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${
        active
          ? "text-token-text"
          : "text-text-secondary hover:bg-token-element hover:text-token-text"
      }`}
    >
      {children}
    </button>
  );
}

export function MessageItem({
  message,
  streaming,
  onCopy,
  copied,
  onRegenerate,
  onEdit,
  isLastAssistant,
}: {
  message: Message;
  streaming: boolean;
  onCopy: () => void;
  copied: boolean;
  onRegenerate?: () => void;
  onEdit?: (text: string) => void;
  isLastAssistant?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!editing) return;
    const ta = taRef.current;
    if (!ta) return;
    ta.focus();
    ta.style.height = "0px";
    ta.style.height = ta.scrollHeight + "px";
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }, [editing]);

  if (message.role === "user") {
    return (
      <div className="animate-fade-in group flex justify-end pb-1 pt-1">
        <div className="flex max-w-[85%] items-start gap-2 sm:max-w-[75%]">
          {onEdit && !editing && (
            <button
              onClick={() => {
                setDraft(message.content);
                setEditing(true);
              }}
              aria-label="Editar mensagem"
              className="mt-1.5 hidden h-8 w-8 shrink-0 place-items-center rounded-lg text-text-secondary opacity-0 transition-all hover:bg-token-element hover:text-token-text group-hover:opacity-100 sm:grid"
            >
              <IconPencil width={18} height={18} />
            </button>
          )}

          {editing ? (
            <div className="w-full min-w-[260px] rounded-3xl border border-token-stroke bg-token-bubble p-2">
              <textarea
                ref={taRef}
                rows={1}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  e.target.style.height = "0px";
                  e.target.style.height = Math.min(e.target.scrollHeight, 240) + "px";
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (draft.trim()) {
                      onEdit?.(draft.trim());
                      setEditing(false);
                    }
                  }
                  if (e.key === "Escape") setEditing(false);
                }}
                className="scrollbar-thin max-h-60 w-full resize-none bg-transparent px-3 py-1.5 text-[16px] leading-6 text-token-text outline-none"
              />
              <div className="flex justify-end gap-2 px-1 pb-1 pt-2">
                <button
                  onClick={() => setEditing(false)}
                  className="rounded-full border border-token-stroke px-3 py-1.5 text-[13px] font-medium text-token-text transition-colors hover:bg-token-element-hover"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    if (draft.trim()) {
                      onEdit?.(draft.trim());
                      setEditing(false);
                    }
                  }}
                  className="rounded-full bg-token-text px-3 py-1.5 text-[13px] font-semibold text-token-main transition-opacity hover:opacity-90"
                >
                  Enviar
                </button>
              </div>
            </div>
          ) : (
            <div className="whitespace-pre-wrap rounded-3xl bg-token-bubble px-5 py-2.5 text-[16px] leading-6 text-token-text">
              {message.content}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- assistant ---------------- */
  return (
    <div className="group animate-fade-in flex gap-3 py-3 sm:gap-4">
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-token-stroke text-token-text">
        <BrandMark size={17} />
      </span>

      <div className="min-w-0 flex-1">
        {message.error && (
          <div className="mb-2 flex items-start gap-2.5 rounded-2xl border border-[#5a3a3a] bg-[#2a1f1f] px-4 py-3 dark:border-[#5a3a3a] dark:bg-[#2a1f1f]">
            <IconAlert width={17} height={17} className="mt-0.5 shrink-0 text-[#e08a8a]" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-[#f0b4b4]">
                Não foi possível gerar a resposta
              </p>
              <p className="mt-0.5 break-words text-[13px] leading-relaxed text-[#d9a3a3]">
                {message.error}
              </p>
              {onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="mt-2 flex items-center gap-1.5 rounded-full border border-[#5a3a3a] px-3 py-1 text-[12px] font-medium text-[#f0b4b4] transition-colors hover:bg-[#3a2a2a]"
                >
                  <IconRefresh width={13} height={13} />
                  Tentar novamente
                </button>
              )}
            </div>
          </div>
        )}

        {message.pending && !message.content ? (
          <div className="flex items-center gap-1.5 pt-1.5 text-text-secondary">
            <span className="thinking-dot" />
            <span className="thinking-dot" />
            <span className="thinking-dot" />
          </div>
        ) : (
          <Markdown content={message.content} streaming={streaming} />
        )}

        {!streaming && !message.pending && !(message.error && !message.content) && (
          <div className="-ml-1.5 mt-1 flex items-center gap-0.5 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
            <ActionButton label={copied ? "Copiado" : "Copiar"} onClick={onCopy} active={copied}>
              {copied ? (
                <IconCheck width={16} height={16} />
              ) : (
                <IconCopy width={16} height={16} />
              )}
            </ActionButton>
            <ActionButton label="Bom">
              <IconThumbUp width={16} height={16} />
            </ActionButton>
            <ActionButton label="Ruim">
              <IconThumbDown width={16} height={16} />
            </ActionButton>
            <ActionButton label="Ler em voz alta">
              <IconSpeaker width={16} height={16} />
            </ActionButton>
            {isLastAssistant && onRegenerate && (
              <ActionButton label="Gerar novamente" onClick={onRegenerate}>
                <IconRefresh width={16} height={16} />
              </ActionButton>
            )}
            <ActionButton label="Mais">
              <IconDots width={16} height={16} />
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  );
}
