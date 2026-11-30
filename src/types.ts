export type Role = "user" | "assistant";

export type ModelId = "if5-auto" | "if5-thinking" | "if5-pro";

export interface Model {
  id: ModelId;
  name: string;
  description: string;
  badge?: string;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
  model?: ModelId;
  pending?: boolean;
  /** human-readable failure text, rendered as an inline error card */
  error?: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model: ModelId;
}

export const MODELS: Model[] = [
  {
    id: "if5-auto",
    name: "IF-5",
    description: "Ótimo para a maioria das tarefas",
  },
  {
    id: "if5-thinking",
    name: "IF-5 Thinking",
    description: "Raciocina mais antes de responder",
  },
  {
    id: "if5-pro",
    name: "IF-5 Pro",
    description: "Pesquisa avançada e respostas longas",
    badge: "Plus",
  },
];

export const modelName = (id: ModelId) =>
  MODELS.find((m) => m.id === id)?.name ?? "IF-5";
