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
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview
```

Stack: **React 19 + TypeScript + Vite + Tailwind CSS v4** (sem UI kit).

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

## Conectar a um backend real

A resposta vem de `src/lib/responses.ts` (`pickReply` + `streamReply`).
Substitua `streamReply` por um `fetch` com `ReadableStream` chamando
`onChunk` a cada pedaço recebido — o resto da UI continua igual.
