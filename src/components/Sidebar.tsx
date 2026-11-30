import { useEffect, useRef, useState } from "react";
import type { Chat } from "../types";
import { BUCKET_ORDER, bucketLabel } from "../lib/util";
import {
  BrandMark,
  IconChats,
  IconChevronDown,
  IconCheck,
  IconDots,
  IconFolderPlus,
  IconHelp,
  IconLibrary,
  IconLogout,
  IconMoon,
  IconNewChat,
  IconPencil,
  IconSearch,
  IconSettings,
  IconSidebar,
  IconSun,
  IconTrash,
  IconX,
} from "./Icons";

interface Props {
  chats: Chat[];
  activeId: string | null;
  open: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onSearch: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onCollapse: () => void;
  /** connection state of the API server, shown in the footer */
  status?: { mode: "live" | "demo" | "offline"; label?: string };
}

function Row({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] font-medium transition-colors duration-100 ${
        active
          ? "bg-token-sidebar-hover text-token-text"
          : "text-text-secondary hover:bg-token-sidebar-hover hover:text-token-text"
      }`}
    >
      <span className="shrink-0 opacity-90">{icon}</span>
      <span className="truncate">{label}</span>
    </button>
  );
}

function ChatItem({
  chat,
  active,
  onSelect,
  onDelete,
  onRename,
}: {
  chat: Chat;
  active: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onRename: (t: string) => void;
}) {
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(chat.title);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [menu]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commit = () => {
    const t = draft.trim();
    if (t) onRename(t);
    else setDraft(chat.title);
    setEditing(false);
  };

  return (
    <div className="group/chat relative">
      {editing ? (
        <div className="flex items-center gap-1 rounded-lg bg-token-sidebar-hover px-2 py-1.5">
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key === "Escape") {
                setDraft(chat.title);
                setEditing(false);
              }
            }}
            className="w-full bg-transparent text-[14px] text-token-text outline-none"
          />
        </div>
      ) : (
        <>
          <button
            onClick={onSelect}
            className={`flex w-full items-center rounded-lg py-2 pl-2.5 pr-8 text-left text-[14px] transition-colors duration-100 ${
              active
                ? "bg-token-sidebar-hover text-token-text"
                : "text-text-secondary hover:bg-token-sidebar-hover hover:text-token-text"
            }`}
          >
            <span className="truncate">{chat.title}</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenu((m) => !m);
            }}
            aria-label="Ações da conversa"
            className={`absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-text-secondary transition-all duration-100 hover:bg-token-element hover:text-token-text ${
              menu ? "opacity-100" : "opacity-0 group-hover/chat:opacity-100"
            }`}
          >
            <IconDots width={18} height={18} />
          </button>

          {menu && (
            <div
              ref={menuRef}
              className="animate-pop-in absolute right-1 top-9 z-50 w-52 overflow-hidden rounded-xl border border-token-stroke bg-token-sidebar py-1 shadow-xl"
            >
              <button
                onClick={() => {
                  setDraft(chat.title);
                  setEditing(true);
                  setMenu(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[14px] text-token-text hover:bg-token-sidebar-hover"
              >
                <IconPencil width={17} height={17} /> Renomear
              </button>
              <button
                onClick={() => {
                  setMenu(false);
                  onDelete();
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[14px] text-token-text hover:bg-token-sidebar-hover"
              >
                <IconTrash width={17} height={17} /> Excluir
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function UserMenu({
  theme,
  onToggleTheme,
}: {
  theme: "dark" | "light";
  onToggleTheme: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const Item = ({
    icon,
    label,
    onClick,
    trailing,
  }: {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    trailing?: React.ReactNode;
  }) => (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[14px] text-token-text transition-colors hover:bg-token-sidebar-hover"
    >
      <span className="text-text-secondary">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {trailing}
    </button>
  );

  return (
    <div ref={ref} className="relative">
      {open && (
        <div className="animate-pop-in absolute bottom-14 left-0 z-50 w-64 overflow-hidden rounded-xl border border-token-stroke bg-token-sidebar py-1 shadow-2xl">
          <Item icon={<IconSettings width={18} height={18} />} label="Configurações" onClick={() => setOpen(false)} />
          <div className="my-1 h-px bg-token-stroke-soft" />
          <Item
            icon={theme === "dark" ? <IconMoon width={18} height={18} /> : <IconSun width={18} height={18} />}
            label="Tema"
            onClick={onToggleTheme}
            trailing={
              <span className="flex items-center gap-1 text-[12px] text-text-secondary">
                {theme === "dark" ? "Escuro" : "Claro"}
                <IconChevronDown width={14} height={14} />
              </span>
            }
          />
          <div className="my-1 h-px bg-token-stroke-soft" />
          <Item icon={<IconHelp width={18} height={18} />} label="Ajuda e suporte" onClick={() => setOpen(false)} />
          <Item icon={<IconLogout width={18} height={18} />} label="Sair" onClick={() => setOpen(false)} />
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 transition-colors ${
          open ? "bg-token-sidebar-hover" : "hover:bg-token-sidebar-hover"
        }`}
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#7a5af8] text-[12px] font-semibold text-white">
          EU
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-[14px] font-medium text-token-text">
            Estudante
          </span>
          <span className="block truncate text-[12px] text-text-tertiary">
            Plano gratuito
          </span>
        </span>
      </button>
    </div>
  );
}

const STATUS_DOT: Record<"live" | "demo" | "offline", string> = {
  live: "bg-[#10a37f]",
  demo: "bg-[#e0a33e]",
  offline: "bg-[#8f8f8f]",
};

const STATUS_HINT: Record<"live" | "demo" | "offline", string> = {
  live: "Servidor de API ativo — respostas reais em streaming",
  demo: "Sem chave configurada — respostas locais simuladas",
  offline: "Servidor de API inacessível — respostas locais simuladas",
};

export function SidebarContent({
  chats,
  activeId,
  onClose,
  onSelect,
  onNew,
  onDelete,
  onRename,
  onSearch,
  theme,
  onToggleTheme,
  onCollapse,
  status = { mode: "demo" },
}: Omit<Props, "open">) {
  const groups = new Map<string, Chat[]>();
  for (const c of chats) {
    const label = bucketLabel(c.updatedAt);
    const arr = groups.get(label) ?? [];
    arr.push(c);
    groups.set(label, arr);
  }
  const orderedLabels = [
    ...BUCKET_ORDER.filter((l) => groups.has(l)),
    ...[...groups.keys()].filter((l) => !BUCKET_ORDER.includes(l)),
  ];

  const content = (
    <div className="flex h-full w-[260px] flex-col bg-token-sidebar">
      {/* top */}
      <div className="flex items-center justify-between px-2 pb-1 pt-2.5">
        <button
          onClick={onCollapse}
          aria-label="Recolher barra lateral"
          className="hidden rounded-lg p-2 text-text-secondary transition-colors hover:bg-token-sidebar-hover hover:text-token-text md:grid"
        >
          <IconSidebar />
        </button>
        <div className="flex items-center gap-1">
          <button
            onClick={onSearch}
            aria-label="Pesquisar conversas"
            className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-token-sidebar-hover hover:text-token-text md:hidden"
          >
            <IconSearch />
          </button>
          <button
            onClick={onNew}
            aria-label="Nova conversa"
            className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-token-sidebar-hover hover:text-token-text"
          >
            <IconPencil />
          </button>
          <button
            onClick={onClose}
            aria-label="Fechar barra lateral"
            className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-token-sidebar-hover hover:text-token-text md:hidden"
          >
            <IconX />
          </button>
        </div>
      </div>

      {/* nav */}
      <nav className="px-2 pb-2">
        <Row
          icon={<IconNewChat width={19} height={19} />}
          label="Nova conversa"
          onClick={onNew}
        />
        <Row
          icon={<IconSearch width={19} height={19} />}
          label="Pesquisar conversas"
          onClick={onSearch}
        />
        <Row
          icon={<IconLibrary width={19} height={19} />}
          label="Biblioteca"
          onClick={() => {}}
        />
        <div className="my-2 h-px bg-token-stroke-soft" />
        <Row
          icon={<IconFolderPlus width={19} height={19} />}
          label="Projetos"
          onClick={() => {}}
        />
        <Row
          icon={<IconChats width={19} height={19} />}
          label="Conversas"
          onClick={() => {}}
          active={false}
        />
      </nav>

      {/* history */}
      <div className="scrollbar-thin flex-1 overflow-y-auto overflow-x-hidden px-2 pb-3">
        {orderedLabels.length === 0 && (
          <p className="px-2.5 py-3 text-[13px] leading-relaxed text-text-tertiary">
            Suas conversas aparecem aqui.
          </p>
        )}
        {orderedLabels.map((label) => (
          <div key={label} className="mb-2">
            <h3 className="px-2.5 pb-1 pt-2 text-[12px] font-medium text-text-tertiary">
              {label}
            </h3>
            <div className="flex flex-col gap-px">
              {(groups.get(label) ?? []).map((chat) => (
                <ChatItem
                  key={chat.id}
                  chat={chat}
                  active={chat.id === activeId}
                  onSelect={() => {
                    onSelect(chat.id);
                    onClose();
                  }}
                  onDelete={() => onDelete(chat.id)}
                  onRename={(t) => onRename(chat.id, t)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* footer */}
      <div className="border-t border-token-stroke-soft px-2 py-2">
        <button className="mb-1 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-token-sidebar-hover">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-token-stroke text-[10px] text-text-secondary">
            <IconCheck width={12} height={12} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium text-token-text">
              Atualizar plano
            </span>
            <span className="block truncate text-[12px] text-text-tertiary">
              Mais acesso aos melhores modelos
            </span>
          </span>
        </button>
        <UserMenu theme={theme} onToggleTheme={onToggleTheme} />
      </div>

      <div className="hidden items-center gap-2 px-4 pb-3 pt-1 text-[11px] text-text-tertiary md:flex">
        <BrandMark size={14} className="shrink-0 text-text-tertiary" />
        <span className="truncate">Meu IF</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5" title={STATUS_HINT[status.mode]}>
          <span
            className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status.mode]}`}
          />
          <span className="max-w-[120px] truncate">
            {status.mode === "live"
              ? status.label ?? "API conectada"
              : status.mode === "demo"
                ? "modo demo"
                : "api offline"}
          </span>
        </span>
      </div>
    </div>
  );

  return content;
}

export function SidebarDrawer({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 md:hidden">
      <div className="animate-overlay-in absolute inset-0 bg-overlay" onClick={onClose} />
      <div className="animate-sheet-in absolute inset-y-0 left-0 shadow-2xl">{children}</div>
    </div>
  );
}
