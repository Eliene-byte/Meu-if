# Meu IF — interface de chat

Clone de interface de assistente de IA: layout, sistema de cores, tipografia,
componentes, estados e animações fieis ao padrão usado pelos chats modernos
(sidebar recolhível, histórico agrupado por data, seletor de modelo, composer
arredondado, streaming palavra a palavra, tema claro/escuro).

> A identidade visual (nome, logotipo e marca) é **original e neutra** — `Meu IF`,
> modelos `IF-5`. Nenhuma marca de terceiros foi reproduzida.

## Rodando

```bash
npm install

npm run dev          # só a interface — http://localhost:5173 (modo demonstração)
npm run server       # só o servidor de API — porta 8787
npm run dev:all      # os dois juntos (recomendado)

npm run build        # gera dist/
npm run typecheck    # checa src/ e server/
```

Stack: **React 19 + TypeScript + Vite + Tailwind CSS v4 + lucide-react**,
servidor **Hono + Vercel AI SDK v7** (`ai` + `@ai-sdk/openai`).

## Conectar a uma API real

O navegador **nunca** vê a chave: ele fala só com `/api` (URL relativa), o Vite
faz proxy para o servidor Node em `server/index.ts`, e é ali que a chave vive.

```
navegador ──/api/chat──▶ proxy Vite (5173) ──▶ Hono (8787) ──▶ AI SDK ──▶ provedor
```

1. Copie `.env.example` para `.env`
2. Preencha `PROVIDER_API_KEY` e, se não for OpenAI, `PROVIDER_BASE_URL`
3. `npm run dev:all`

Funciona com qualquer endpoint compatível com OpenAI:

| Provedor | `PROVIDER_BASE_URL` |
| --- | --- |
| OpenAI | `https://api.openai.com/v1` |
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai` |
| Together | `https://api.together.xyz/v1` |
| Ollama (local) | `http://localhost:11434/v1` |
| LM Studio (local) | `http://localhost:1234/v1` |

Variáveis principais:

| Var | Função |
| --- | --- |
| `PROVIDER_API_KEY` | sem ela, a UI roda em **modo demonstração** |
| `PROVIDER_BASE_URL` | endpoint compatível com OpenAI |
| `PROVIDER_API` | `chat` (padrão, `/chat/completions`) ou `responses` (API nova da OpenAI) |
| `DEFAULT_MODEL` | modelo usado quando um tier não é definido |
| `MODEL_FAST` / `MODEL_THINKING` / `MODEL_PRO` | mapeiam os 3 tiers da interface para modelos reais |
| `SYSTEM_PROMPT`, `MAX_TOKENS`, `TEMPERATURE`, `PORT` | ajuste fino |

O indicador no rodapé da sidebar mostra o estado: **verde** = API conectada,
**âmbar** = modo demo (sem chave), **cinza** = servidor inacessível.

### Testar o streaming sem chave

Há um provedor OpenAI-compatible de mentira em `scripts/mock-provider.mjs`,
útil para exercitar o caminho real (SSE → AI SDK → navegador) sem gastar crédito:

```bash
node scripts/mock-provider.mjs &
PROVIDER_API_KEY=test PROVIDER_BASE_URL=http://127.0.0.1:9999/v1 \
DEFAULT_MODEL=mock-1 npm run server
```

### Contrato de streaming

`src/lib/api.ts` expõe `streamChat({ messages, model, signal, onChunk })`, onde
`onChunk` recebe o texto **acumulado** — o mesmo contrato do motor de demo
(`src/lib/responses.ts`). Por isso a UI é idêntica nos dois modos, e trocar um
pelo outro é uma linha em `App.tsx` (`liveEnabled`). Abortar (`AbortController`)
preserva o texto já recebido.

## O que está implementado

| Área | Detalhes |
| --- | --- |
| Sidebar | Nova conversa, pesquisa, biblioteca, projetos, histórico agrupado (Hoje / Ontem / Últimos 7 e 30 dias), menu por item (renomear/excluir), rodapé com plano e menu do usuário, recolher no desktop e drawer no mobile |
| Top bar | Seletor de modelo com descrições e check, conversa temporária com switch, compartilhar, overflow |
| Composer | Textarea auto-expansiva (máx. 200 px), Enter envia / Shift+Enter quebra linha, chips de sugestão no estado vazio, anexar, ferramentas, ditar, botão enviar desabilitado sem texto, botão parar durante o streaming |
| Mensagens | Bolha do usuário à direita, assistente com avatar + markdown (GFM: tabelas, listas de tarefas, código com realce e botão copiar), barra de ações no hover (copiar, 👍/👎, ler em voz alta, regenerar), edição inline da mensagem do usuário |
| Streaming | Latência simulada → indicador "pensando" (3 pontos) → texto palavra a palavra com caret piscando; botão parar cancela e mantém o que já foi gerado |
| Estado | Conversas, tema e modelo persistidos em `localStorage` |
| Atalhos | `Ctrl/⌘+K` pesquisa · `Ctrl/⌘+Shift+O` nova conversa · `Ctrl/⌘+Shift+S` recolher sidebar · `Esc` fecha |
| Responsivo | Drawer no mobile, largura de leitura `max-w-3xl`, scroll fino que só aparece no hover, botão "rolar até o fim" |
| Acessibilidade | `aria-label` nos botões de ícone, `aria-live` para o estado de geração, foco visível, `prefers-reduced-motion` |

## Tokens de tema

Todas as cores vivem em `src/index.css` como variáveis (`--color-token-main`,
`--color-token-sidebar`, `--color-token-bubble`, `--color-token-stroke`,
`--color-text-secondary`…). O tema claro sobrescreve as mesmas variáveis em
`html:not(.dark)` — trocar a paleta inteira é editar 10 valores.

## Trocar a marca

- `src/components/Icons.tsx` → `BrandMark` (o logotipo)
- `src/types.ts` → `MODELS` (nomes e descrições dos modelos)
- `index.html` → título; `public/favicon.svg` → ícone

## Estrutura

```
src/
├── App.tsx                estado, streaming, atalhos, auto-scroll
├── index.css              tokens de tema, prose, blocos de código, animações
├── types.ts               Chat / Message / Model + lista MODELS
├── components/            Sidebar, TopBar, Composer, MessageItem, Markdown, SearchModal, Icons
└── lib/                   api.ts (rede) · responses.ts (demo) · store.ts · util.ts · cn.ts
server/index.ts            Hono + AI SDK: /api/health e /api/chat (stream)
scripts/mock-provider.mjs  provedor OpenAI-compatible para testes
```
