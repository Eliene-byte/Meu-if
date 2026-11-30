/**
 * Demo answer engine: picks a canned, contextual reply (all original text)
 * and streams it word-by-word so the UI behaves like a real chat.
 */

const GENERIC = [
  `Boa pergunta. Vou organizar a resposta em três partes: o contexto, a prática e os próximos passos.

## Contexto

Quando você descreve esse cenário, o ponto central é separar **o que é estado** de **o que é aparência**. Misturar os dois é a causa mais comum de interfaces que "funcionam" mas ficam difíceis de manter.

## Na prática

1. Comece modelando os dados como eles realmente são, sem pensar em tela.
2. Derive a interface a partir desse modelo — nunca o contrário.
3. Só então trate detalhes visuais: espaçamento, contraste, foco.

> Regra que uso sempre: se eu não consigo descrever o estado em uma frase, o modelo ainda está errado.

## Próximos passos

- Escreva um exemplo mínimo que reproduza o comportamento.
- Me diga o resultado e eu ajusto a abordagem.

Se quiser, posso detalhar qualquer um desses pontos.`,

  `Consigo te ajudar com isso. Um resumo direto antes dos detalhes:

**Resumo:** o caminho mais curto é reduzir o problema a uma entrada, uma transformação e uma saída — e validar cada uma isoladamente.

| Etapa | O que verificar | Custo |
| --- | --- | --- |
| Entrada | formato e valores ausentes | baixo |
| Transformação | casos de borda | médio |
| Saída | consistência e ordenação | baixo |

Depois de validar, o restante costuma ser ajuste fino. Quer que eu escreva o código da etapa de transformação?`,

  `Interessante — e há mais de uma forma válida de resolver.

A abordagem mais simples é a iterativa: você percorre os dados uma vez, acumula o resultado e trata as exceções no caminho. Ela é menos elegante, mas é fácil de depurar e de explicar para outra pessoa.

A alternativa é declarativa: você descreve *o que* quer e deixa a biblioteca cuidar do *como*. Fica mais curto, porém exige conhecer bem as ferramentas.

Se o objetivo é aprendizado, sugiro a iterativa primeiro e a declarativa depois de entender o que ela está fazendo por baixo.`,
];

const CODE = `Claro — aqui está uma implementação limpa e comentada.

\`\`\`ts
type Chat = {
  id: string;
  title: string;
  updatedAt: number;
};

/** Agrupa conversas por "Hoje", "Ontem", "Últimos 7 dias"... */
export function groupByRecency(chats: Chat[]): Map<string, Chat[]> {
  const day = 86_400_000;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const groups = new Map<string, Chat[]>();

  for (const chat of chats) {
    const diff = Math.floor((startOfToday.getTime() - chat.updatedAt) / day);
    const label =
      chat.updatedAt >= startOfToday.getTime() ? "Hoje"
      : diff <= 0 ? "Ontem"
      : diff < 7 ? "Últimos 7 dias"
      : diff < 30 ? "Últimos 30 dias"
      : "Mais antigos";

    const bucket = groups.get(label) ?? [];
    bucket.push(chat);
    groups.set(label, bucket);
  }

  return groups;
}
\`\`\`

Pontos importantes:

- **Complexidade O(n)** — uma única passada, sem ordenações repetidas.
- O cálculo usa o *início do dia local*, então "Hoje" respeita o fuso do usuário.
- Retornar um \`Map\` preserva a ordem de inserção, o que evita reordenar depois.

Se preferir, adapto para retornar um array de \`{ label, chats }\`, que é mais fácil de renderizar.`;

const REACT = `Boa — é um caso clássico de estado derivado.

\`\`\`tsx
import { useEffect, useRef, useState } from "react";

export function useAutoScroll<T>(items: T[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || !pinned) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [items, pinned]);

  return { ref, pinned, setPinned };
}
\`\`\`

Como usar:

1. Coloque \`ref\` no container que rola.
2. Enquanto \`pinned\` for \`true\`, a lista acompanha o conteúdo novo.
3. Quando o usuário rolar para cima, você chama \`setPinned(false)\` e o auto-scroll para de brigar com ele.

Esse detalhe — *parar de rolar quando o usuário assume o controle* — é o que separa uma boa experiência de uma irritante. Quer que eu adicione o detector de rolagem?`;

const PLAN = `Perfeito para estruturar. Segue um plano em fases, com entregas verificáveis em cada uma.

## Fase 1 — Descoberta (2 dias)
- [ ] Mapear quem usa e com que frequência
- [ ] Listar as 5 tarefas mais repetidas
- [ ] Registrar o que já existe hoje (planilhas, anotações, sistemas)

## Fase 2 — Escopo (3 dias)
- [ ] Definir o que entra na primeira versão
- [ ] Escrever 3 critérios de aceite por funcionalidade
- [ ] Escolher a stack e o ambiente de deploy

## Fase 3 — Construção (2 semanas)
- [ ] Modelo de dados e persistência
- [ ] Telas principais com dados reais
- [ ] Estados vazios, de erro e de carregamento

## Fase 4 — Validação (3 dias)
- [ ] Teste com 3 usuários reais
- [ ] Ajustes de usabilidade
- [ ] Documentação mínima de uso

**Risco principal:** querer entregar tudo na Fase 3. Se cortar, corte escopo — nunca os testes.

Quer que eu detalhe alguma fase em tarefas diárias?`;

const SUMMARY = `Feito. Vou em três níveis de leitura:

**Em uma frase:** o texto defende que consistência vale mais que novidade, e que pequenas decisões repetidas definem o resultado final.

**Em um parágrafo:** o autor começa mostrando exemplos de projetos que falharam não por falta de ideia, mas por falta de padrão. Em seguida, propõe três hábitos — documentar decisões, revisar em ciclos curtos e medir o que importa. Por fim, argumenta que times maduros discutem o *sistema*, não o incidente isolado.

**Pontos-chave:**
1. Padronizar reduz a carga de decisão no dia a dia.
2. Ciclos curtos de revisão evitam retrabalho grande.
3. Métricas servem para aprender, não para punir.

Posso expandir qualquer um desses itens ou reescrever em outro tom (mais formal, mais curto, para apresentação).`;

export function pickReply(prompt: string): string {
  const p = prompt.toLowerCase();

  if (/(código|codigo|code|function|função|funcao|react|typescript|javascript|python|bug|erro|implement)/.test(p)) {
    return /(react|componente|hook|estado)/.test(p) ? REACT : CODE;
  }
  if (/(plano|planejar|planejamento|roadmap|cronograma|etapas|fase)/.test(p)) return PLAN;
  if (/(resum|resumo|sintetiz|tl;dr|texto longo)/.test(p)) return SUMMARY;

  return GENERIC[Math.floor(Math.random() * GENERIC.length)];
}

/** Simulates server latency + word-by-word streaming. */
export function streamReply(
  full: string,
  onChunk: (partial: string) => void,
  onDone: () => void,
  signal: { stopped: boolean }
): () => void {
  const tokens = full.match(/\S+\s*/g) ?? [full];
  let i = 0;
  let acc = "";
  let timer: number;

  const thinkDelay = window.setTimeout(() => {
    timer = window.setInterval(() => {
      if (signal.stopped) {
        window.clearInterval(timer);
        onDone();
        return;
      }
      // burst 1–3 tokens per tick, like a real stream
      const burst = 1 + Math.floor(Math.random() * 3);
      for (let k = 0; k < burst && i < tokens.length; k++) acc += tokens[i++];
      onChunk(acc);
      if (i >= tokens.length) {
        window.clearInterval(timer);
        onDone();
      }
    }, 26);
  }, 550 + Math.random() * 450);

  return () => {
    window.clearTimeout(thinkDelay);
    window.clearInterval(timer);
  };
}
