import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Chat, ModelId } from "./types";
import { MODELS, modelName } from "./types";
import { loadChats, loadModel, loadTheme, saveChats, saveModel, saveTheme } from "./lib/store";
import { pickReply, streamReply } from "./lib/responses";
import { fetchApiConfig, streamChat, type ApiConfig, type ChatMsg } from "./lib/api";
import { titleFrom, uid } from "./lib/util";
import { SidebarContent, SidebarDrawer } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { Composer } from "./components/Composer";
import { MessageItem } from "./components/MessageItem";
import { SearchModal } from "./components/SearchModal";
import { IconScrollDown } from "./components/Icons";

const GREETINGS = [
  "No que você está pensando hoje?",
  "Por onde começamos?",
  "Como posso ajudar agora?",
];

export default function App() {
  /* ---------------- state ---------------- */
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [model, setModel] = useState<ModelId>("if5-auto");
  const [draft, setDraft] = useState("");
  const [temporary, setTemporary] = useState(false);

  const [sidebarDesktop, setSidebarDesktop] = useState(true);
  const [sidebarMobile, setSidebarMobile] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [live, setLive] = useState<{ id: string; text: string } | null>(null);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pinned, setPinned] = useState(true);
  const [api, setApi] = useState<ApiConfig | null>(null);
  const [greeting] = useState(() => GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const signalRef = useRef<{ stopped: boolean }>({ stopped: false });
  const cancelRef = useRef<(() => void) | null>(null);
  const finalRef = useRef<string>("");

  /* ---------------- boot ---------------- */
  useEffect(() => {
    const t = loadTheme();
    setTheme(t);
    document.documentElement.classList.toggle("dark", t === "dark");
    setChats(loadChats().sort((a, b) => b.updatedAt - a.updatedAt));
    const saved = loadModel();
    if (saved && MODELS.some((m) => m.id === saved)) setModel(saved as ModelId);

    let alive = true;
    fetchApiConfig().then((cfg) => {
      if (alive && cfg) setApi(cfg);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    saveTheme(theme);
  }, [theme]);

  useEffect(() => saveChats(chats), [chats]);
  useEffect(() => saveModel(model), [model]);

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeId) ?? null,
    [chats, activeId]
  );
  const messages = activeChat?.messages ?? [];

  /* ---------------- autoscroll ---------------- */
  useEffect(() => {
    if (!pinned) return;
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight });
  }, [messages.length, live?.text, pinned]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    setPinned(atBottom);
  };

  /* ---------------- streaming ---------------- */
  const liveEnabled = !!api?.enabled;

  /** Commits the final text (or an error) into the chat and clears UI state. */
  const commitStream = useCallback((chatId: string, msgId: string, error?: string) => {
    const text = finalRef.current;
    setChats((cs) =>
      cs.map((c) =>
        c.id !== chatId
          ? c
          : {
              ...c,
              updatedAt: Date.now(),
              messages: c.messages.map((m) =>
                m.id === msgId ? { ...m, content: text, pending: false, error } : m
              ),
            }
      )
    );
    setLive(null);
    setStreamingId(null);
    cancelRef.current = null;
  }, []);

  const beginStream = useCallback(
    (chatId: string, msgId: string, prompt: string, history: ChatMsg[]) => {
      const signal = { stopped: false };
      signalRef.current = signal;
      setStreamingId(msgId);
      setLive({ id: msgId, text: "" });
      finalRef.current = "";
      setPinned(true);

      const push = (partial: string) => {
        finalRef.current = partial;
        setLive({ id: msgId, text: partial });
      };

      if (liveEnabled) {
        const ctrl = new AbortController();
        cancelRef.current = () => {
          signal.stopped = true;
          ctrl.abort();
        };
        void (async () => {
          try {
            await streamChat({ messages: history, model, signal: ctrl.signal, onChunk: push });
            commitStream(chatId, msgId);
          } catch (err) {
            if (signal.stopped || ctrl.signal.aborted) {
              commitStream(chatId, msgId); // user pressed stop → keep partial text
              return;
            }
            const message =
              err instanceof Error ? err.message : "Não foi possível concluir a requisição.";
            commitStream(chatId, msgId, message);
          }
        })();
        return;
      }

      // demo mode: local engine, same onChunk contract
      cancelRef.current = streamReply(
        pickReply(prompt),
        push,
        () => commitStream(chatId, msgId),
        signal
      );
    },
    [commitStream, liveEnabled, model]
  );

  const stopStream = useCallback(() => {
    signalRef.current.stopped = true;
    cancelRef.current?.();
    cancelRef.current = null;
  }, []);

  useEffect(() => () => cancelRef.current?.(), []);

  /** Conversation so far, ready to be sent to the model (errors excluded). */
  const historyOf = useCallback((msgs: Chat["messages"]): ChatMsg[] => {
    const out: ChatMsg[] = [];
    for (const m of msgs) {
      if (m.error || !m.content.trim()) continue;
      out.push({ role: m.role, content: m.content });
    }
    return out;
  }, []);

  /* ---------------- mutations ---------------- */
  const patchChat = (id: string, fn: (c: Chat) => Chat) =>
    setChats((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  const newChat = useCallback(() => {
    stopStream();
    setActiveId(null);
    setDraft("");
    setSidebarMobile(false);
  }, [stopStream]);

  const sendMessage = useCallback(
    (raw: string, editIndex?: number) => {
      const text = raw.trim();
      if (!text || streamingId) return;

      const userMsg = {
        id: uid(),
        role: "user" as const,
        content: text,
        createdAt: Date.now(),
      };
      const botMsg = {
        id: uid(),
        role: "assistant" as const,
        content: "",
        createdAt: Date.now(),
        model,
        pending: true,
      };

      if (activeChat && editIndex === undefined) {
        const id = activeChat.id;
        patchChat(id, (c) => ({
          ...c,
          updatedAt: Date.now(),
          messages: [...c.messages, userMsg, botMsg],
        }));
        setDraft("");
        beginStream(id, botMsg.id, text, [
          ...historyOf(activeChat.messages),
          { role: "user", content: text },
        ]);
        return;
      }

      if (activeChat && editIndex !== undefined) {
        const id = activeChat.id;
        const kept = activeChat.messages.slice(0, editIndex);
        patchChat(id, (c) => ({
          ...c,
          updatedAt: Date.now(),
          messages: [...kept, userMsg, botMsg],
        }));
        beginStream(id, botMsg.id, text, [...historyOf(kept), { role: "user", content: text }]);
        return;
      }

      const chat: Chat = {
        id: uid(),
        title: titleFrom(text),
        messages: [userMsg, botMsg],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        model,
      };
      setChats((cs) => [chat, ...cs]);
      setActiveId(chat.id);
      setDraft("");
      beginStream(chat.id, botMsg.id, text, [{ role: "user", content: text }]);
    },
    [activeChat, beginStream, historyOf, model, streamingId]
  );

  const regenerate = useCallback(() => {
    if (!activeChat || streamingId) return;
    const msgs = activeChat.messages;
    let lastUserIdx = -1;
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === "user") {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) return;

    const prompt = msgs[lastUserIdx].content;
    const botMsg = {
      id: uid(),
      role: "assistant" as const,
      content: "",
      createdAt: Date.now(),
      model,
      pending: true,
    };
    patchChat(activeChat.id, (c) => ({
      ...c,
      updatedAt: Date.now(),
      messages: [...c.messages.slice(0, lastUserIdx + 1), botMsg],
    }));
    beginStream(
      activeChat.id,
      botMsg.id,
      prompt,
      historyOf(activeChat.messages.slice(0, lastUserIdx + 1))
    );
  }, [activeChat, beginStream, historyOf, model, streamingId]);

  const deleteChat = (id: string) => {
    setChats((cs) => cs.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const renameChat = (id: string, title: string) =>
    patchChat(id, (c) => ({ ...c, title }));

  const copyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = content;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1600);
  };

  /* ---------------- shortcuts ---------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === "o") {
        e.preventDefault();
        newChat();
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        setSidebarDesktop((s) => !s);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [newChat]);

  /* ---------------- render ---------------- */
  const showEmpty = messages.length === 0;
  const lastAssistantId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") return messages[i].id;
    }
    return null;
  }, [messages]);

  return (
    <div className="flex h-full w-full overflow-hidden bg-token-main">
      {/* desktop rail */}
      {sidebarDesktop && (
        <aside className="hidden h-full shrink-0 md:block">
          <SidebarContent
            chats={chats}
            activeId={activeId}
            onClose={() => setSidebarDesktop(false)}
            onSelect={(id) => {
              stopStream();
              setActiveId(id);
              setPinned(true);
            }}
            onNew={newChat}
            onDelete={deleteChat}
            onRename={renameChat}
            onSearch={() => setSearchOpen(true)}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            onCollapse={() => setSidebarDesktop(false)}
            status={
              api
                ? api.enabled
                  ? { mode: "live", label: api.provider }
                  : { mode: "demo" }
                : { mode: "offline" }
            }
          />
        </aside>
      )}

      {/* mobile drawer */}
      {sidebarMobile && (
        <SidebarDrawer onClose={() => setSidebarMobile(false)}>
          <SidebarContent
            chats={chats}
            activeId={activeId}
            onClose={() => setSidebarMobile(false)}
            onSelect={(id) => {
              stopStream();
              setActiveId(id);
              setPinned(true);
              setSidebarMobile(false);
            }}
            onNew={() => {
              newChat();
              setSidebarMobile(false);
            }}
            onDelete={deleteChat}
            onRename={renameChat}
            onSearch={() => {
              setSidebarMobile(false);
              setSearchOpen(true);
            }}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            onCollapse={() => setSidebarMobile(false)}
            status={
              api
                ? api.enabled
                  ? { mode: "live", label: api.provider }
                  : { mode: "demo" }
                : { mode: "offline" }
            }
          />
        </SidebarDrawer>
      )}

      <main className="relative flex h-full min-w-0 flex-1 flex-col">
        <TopBar
          model={model}
          onModel={setModel}
          onOpenSidebar={() =>
            window.matchMedia("(min-width: 768px)").matches
              ? setSidebarDesktop(true)
              : setSidebarMobile(true)
          }
          sidebarHidden={!sidebarDesktop}
          temporary={temporary}
          onToggleTemporary={() => setTemporary((t) => !t)}
        />

        {showEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center px-3 pb-[10vh] sm:px-4">
            <div className="mb-6 flex w-full max-w-3xl items-center gap-3 px-1">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-token-stroke text-token-text">
                <svg viewBox="0 0 32 32" width="19" height="19" fill="none">
                  <rect width="32" height="32" rx="9" fill="currentColor" />
                  <path
                    d="M9.5 21.5v-11l6.5 7.5 6.5-7.5v11"
                    stroke="var(--color-token-main)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.01em] text-token-text sm:text-[30px]">
                {greeting}
              </h1>
            </div>
            <div className="w-full max-w-3xl">
              <Composer
                value={draft}
                onChange={setDraft}
                onSend={() => sendMessage(draft)}
                onStop={stopStream}
                streaming={false}
                showChips
                onPickChip={(_label: string, prompt: string) => setDraft(prompt)}
              />
            </div>
          </div>
        ) : (
          <>
            <div
              ref={scrollRef}
              onScroll={onScroll}
              className="scrollbar-thin flex-1 overflow-y-auto overflow-x-hidden"
            >
              <div className="mx-auto w-full max-w-3xl px-3 pb-4 pt-2 sm:px-4">
                {messages.map((m, i) => {
                  const liveText = live && live.id === m.id ? live.text : null;
                  return (
                    <MessageItem
                      key={m.id}
                      message={
                        liveText !== null
                          ? { ...m, content: liveText, pending: liveText === "" }
                          : m
                      }
                      streaming={streamingId === m.id && !!liveText}
                      copied={copiedId === m.id}
                      onCopy={() =>
                        copyMessage(m.id, liveText ?? m.content)
                      }
                      isLastAssistant={m.id === lastAssistantId}
                      onRegenerate={
                        m.id === lastAssistantId ? regenerate : undefined
                      }
                      onEdit={
                        m.role === "user" && !streamingId
                          ? (text) => sendMessage(text, i)
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            </div>

            <div className="relative shrink-0 px-3 pb-2 pt-1 sm:px-4">
              {!pinned && (
                <button
                  onClick={() => {
                    setPinned(true);
                    scrollRef.current?.scrollTo({
                      top: scrollRef.current.scrollHeight,
                      behavior: "smooth",
                    });
                  }}
                  aria-label="Rolar até o fim"
                  className="animate-pop-in absolute -top-12 left-1/2 grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full border border-token-stroke bg-token-main text-token-text shadow-md transition-colors hover:bg-token-element"
                >
                  <IconScrollDown width={18} height={18} />
                </button>
              )}
              <div className="mx-auto w-full max-w-3xl">
                <Composer
                  value={draft}
                  onChange={setDraft}
                  onSend={() => sendMessage(draft)}
                  onStop={stopStream}
                  streaming={!!streamingId}
                />
              </div>
            </div>
          </>
        )}
      </main>

      {searchOpen && (
        <SearchModal
          chats={chats}
          onClose={() => setSearchOpen(false)}
          onSelect={(id) => {
            stopStream();
            setActiveId(id);
            setPinned(true);
          }}
        />
      )}

      <div className="sr-only" aria-live="polite">
        {streamingId ? `Gerando resposta com ${modelName(model)}` : ""}
      </div>
    </div>
  );
}
