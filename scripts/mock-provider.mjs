/**
 * Provedor OpenAI-compatible de teste.
 * Permite exercitar o streaming real (server → AI SDK → navegador) sem chave.
 *
 *   node scripts/mock-provider.mjs
 *   PROVIDER_API_KEY=test PROVIDER_BASE_URL=http://127.0.0.1:9999/v1 npm run server
 */
import { createServer } from "node:http";

const PORT = Number(process.env.MOCK_PORT ?? 9999);

const REPLY = `Claro — esta resposta veio pelo **caminho real**: navegador → proxy do Vite → servidor Hono → Vercel AI SDK → provedor.

## O que isso prova

1. O \`streamText\` está consumindo SSE no formato OpenAI.
2. O \`smoothStream\` está fatiando a saída palavra a palavra.
3. O cliente lê o \`ReadableStream\` e atualiza a UI sem travar.

\`\`\`ts
const res = await fetch("/api/chat", { method: "POST", body });
const reader = res.body!.getReader();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  onChunk(acc += decoder.decode(value, { stream: true }));
}
\`\`\`

| Camada | Status |
| --- | --- |
| Navegador | ✅ relativo \`/api\` |
| Proxy Vite | ✅ |
| AI SDK | ✅ streaming |

Troque \`PROVIDER_BASE_URL\` por um provedor real e nada mais muda.`;

/** OpenAI chat.completions SSE chunk */
const chunk = (content, finish = null, model = "mock-1") =>
  `data: ${JSON.stringify({
    id: "chatcmpl-mock",
    object: "chat.completion.chunk",
    created: Math.floor(Date.now() / 1000),
    model,
    choices: [{ index: 0, delta: content ? { content } : {}, finish_reason: finish }],
  })}\n\n`;

const server = createServer(async (req, res) => {
  console.log(`  <- ${req.method} ${req.url}`);
  if (req.url?.endsWith("/chat/completions") && req.method === "POST") {
    let body = "";
    for await (const part of req) body += part;

    let payload = {};
    try {
      payload = JSON.parse(body);
    } catch {
      /* keep defaults */
    }
    const stream = payload.stream !== false;
    const model = payload.model ?? "mock-1";

    if (!stream) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ choices: [{ message: { role: "assistant", content: REPLY } }] }));
      return;
    }

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    });
    res.write(chunk("", null, model).replace('"delta":{}', '"delta":{"role":"assistant"}'));

    // stream word by word, honouring client disconnects
    const words = REPLY.match(/\S+\s*/g) ?? [REPLY];
    let i = 0;
    const timer = setInterval(() => {
      if (res.writableEnded || res.destroyed) return clearInterval(timer);
      if (i >= words.length) {
        clearInterval(timer);
        res.write(chunk(null, "stop", model));
        res.write("data: [DONE]\n\n");
        res.end();
        return;
      }
      res.write(chunk(words[i++], null, model));
    }, 18);

    req.on("close", () => clearInterval(timer));
    return;
  }

  if (req.url?.endsWith("/models")) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "mock-1", object: "model" }] }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: { message: "rota não encontrada", type: "invalid_request_error" } }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`  mock provider  http://0.0.0.0:${PORT}/v1`);
});
