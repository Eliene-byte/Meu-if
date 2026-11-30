export type ChatMsg = { role: "system" | "user" | "assistant"; content: string };

export type ApiConfig = {
  ok: boolean;
  enabled: boolean;
  provider: string;
  models: Record<string, string>;
  defaultModel?: string;
};

export class ChatApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ChatApiError";
    this.status = status;
  }
}

/** Probes the backend. Returns null when it is unreachable (offline dev). */
export async function fetchApiConfig(): Promise<ApiConfig | null> {
  try {
    const res = await fetch("/api/health", { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<ApiConfig>;
    return typeof data?.enabled === "boolean" ? (data as ApiConfig) : null;
  } catch {
    return null;
  }
}

/**
 * Streams a completion from /api/chat.
 * `onChunk` receives the CUMULATIVE text so far (same contract as the demo
 * engine), which keeps the UI code path identical for both modes.
 */
export async function streamChat({
  messages,
  model,
  signal,
  onChunk,
}: {
  messages: ChatMsg[];
  model: string;
  signal: AbortSignal;
  onChunk: (cumulative: string) => void;
}): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "text/plain" },
    body: JSON.stringify({ messages, model }),
    signal,
  });

  if (!res.ok) {
    let detail = `Erro ${res.status} no servidor de API.`;
    try {
      const data = (await res.json()) as { message?: string };
      if (data?.message) detail = data.message;
    } catch {
      /* non-JSON error body — keep the generic detail */
    }
    throw new ChatApiError(detail, res.status);
  }

  if (!res.body) throw new ChatApiError("A resposta veio sem corpo.");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let acc = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    acc += decoder.decode(value, { stream: true });
    onChunk(acc);
  }
  acc += decoder.decode(); // flush any trailing multi-byte sequence
  onChunk(acc);
}
