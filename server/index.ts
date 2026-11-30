import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { createOpenAI } from "@ai-sdk/openai";
import { smoothStream, streamText } from "ai";

/* ------------------------------------------------------------------ *
 * Config — everything comes from environment variables.
 * Works with any OpenAI-compatible provider (OpenAI, OpenRouter,
 * Groq, Together, Ollama, LM Studio, vLLM…) via PROVIDER_BASE_URL.
 * ------------------------------------------------------------------ */
const PORT = Number(process.env.PORT ?? 8787);
const API_KEY = process.env.PROVIDER_API_KEY ?? process.env.OPENAI_API_KEY ?? "";
const BASE_URL =
  process.env.PROVIDER_BASE_URL ??
  process.env.OPENAI_BASE_URL ??
  "https://api.openai.com/v1";

const DEFAULT_MODEL = process.env.DEFAULT_MODEL ?? "gpt-4o-mini";
const TIERS = {
  "if5-auto": process.env.MODEL_FAST ?? DEFAULT_MODEL,
  "if5-thinking": process.env.MODEL_THINKING ?? DEFAULT_MODEL,
  "if5-pro": process.env.MODEL_PRO ?? DEFAULT_MODEL,
} as const;

const SYSTEM_PROMPT =
  process.env.SYSTEM_PROMPT ??
  "Você é um assistente útil, direto e preciso. Responda no idioma do usuário " +
    "(por padrão, português do Brasil). Use Markdown com moderação: títulos, " +
    "listas e blocos de código com a linguagem correta quando fizer sentido.";

/**
 * "chat"      → POST {base}/chat/completions  (padrão: OpenAI, OpenRouter,
 *               Groq, Together, Ollama, vLLM, LM Studio…)
 * "responses" → POST {base}/responses         (API nova da OpenAI)
 */
const USE_RESPONSES_API = process.env.PROVIDER_API === "responses";

const MAX_TOKENS = Number(process.env.MAX_TOKENS ?? 2048);
const TEMPERATURE = Number(process.env.TEMPERATURE ?? 0.7);

const enabled = API_KEY.length > 0;
const provider = enabled
  ? createOpenAI({ baseURL: BASE_URL, apiKey: API_KEY })
  : null;

/* ------------------------------------------------------------------ */
type ChatMsg = { role: "system" | "user" | "assistant"; content: string };

const app = new Hono();
app.use(logger());

app.get("/api/health", (c) =>
  c.json({
    ok: true,
    enabled,
    provider: enabled ? new URL(BASE_URL).host : "demo",
    models: TIERS,
    defaultModel: DEFAULT_MODEL,
    api: USE_RESPONSES_API ? "responses" : "chat",
  })
);

app.post("/api/chat", async (c) => {
  if (!enabled || !provider) {
    return c.json(
      {
        error: "api-disabled",
        message:
          "Nenhuma chave configurada no servidor. Defina PROVIDER_API_KEY em .env " +
          "para ativar respostas reais — a interface segue em modo demonstração.",
      },
      503
    );
  }

  let body: { messages?: unknown; model?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "bad-json", message: "Corpo JSON inválido." }, 400);
  }

  const raw = body.messages;
  if (!Array.isArray(raw) || raw.length === 0) {
    return c.json({ error: "bad-messages", message: "messages deve ser uma lista." }, 400);
  }

  const messages: ChatMsg[] = [];
  for (const m of raw) {
    const msg = m as Partial<ChatMsg>;
    if (
      (msg.role === "user" || msg.role === "assistant" || msg.role === "system") &&
      typeof msg.content === "string" &&
      msg.content.length > 0
    ) {
      messages.push({ role: msg.role, content: msg.content });
    }
  }
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return c.json(
      { error: "bad-messages", message: "A última mensagem deve ser do usuário." },
      422
    );
  }
  // hard cap so a long history cannot blow the context window
  const trimmed = messages.slice(-24);

  const tier = (typeof body.model === "string" ? body.model : "if5-auto") as keyof typeof TIERS;
  const modelName = TIERS[tier] ?? DEFAULT_MODEL;

  try {
    const result = streamText({
      model: USE_RESPONSES_API ? provider.responses(modelName) : provider.chat(modelName),
      system: SYSTEM_PROMPT,
      messages: trimmed,
      maxOutputTokens: Number.isFinite(MAX_TOKENS) ? MAX_TOKENS : 2048,
      temperature: Number.isFinite(TEMPERATURE) ? TEMPERATURE : 0.7,
      abortSignal: c.req.raw.signal,
      // word-level smoothing: the browser receives a steady, natural cadence
      experimental_transform: smoothStream({ delayInMs: 12, chunking: "word" }),
      onError: ({ error }) => {
        console.error("[stream error]", error instanceof Error ? error.message : error);
      },
      onFinish: ({ text, finishReason, usage }) => {
        console.log(
          `[done] model=${modelName} finish=${finishReason} chars=${text.length} ` +
            `tokens=${usage?.totalTokens ?? "?"}`
        );
      },
    });

    return result.toTextStreamResponse();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Falha ao iniciar o stream.";
    console.error("[chat error]", message);
    return c.json({ error: "upstream", message }, 502);
  }
});

app.notFound((c) => c.json({ error: "not-found" }, 404));
app.onError((err, c) => {
  console.error("[fatal]", err.message);
  return c.json({ error: "internal", message: err.message }, 500);
});

serve({ fetch: app.fetch, port: PORT, hostname: "0.0.0.0" }, (info) => {
  console.log("");
  console.log(`  API server  http://0.0.0.0:${info.port}`);
  console.log(`  provider    ${enabled ? BASE_URL : "(sem chave → modo demonstração)"}`);
  console.log(`  models      ${JSON.stringify(TIERS)}`);
  console.log(`  endpoint    ${USE_RESPONSES_API ? "/responses" : "/chat/completions"}`);
  console.log("");
});
