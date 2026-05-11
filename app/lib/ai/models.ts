export type ProviderId = "openai" | "anthropic" | "openrouter" | "zen";

export type ModelInfo = {
  id: string;
  provider: ProviderId;
  name: string;
  description: string;
  contextWindow: number;
  supportsVision: boolean;
  supportsTools: boolean;
};

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  openrouter: "OpenRouter",
  zen: "OpenCode Zen",
};

export const MODELS: ModelInfo[] = [
  {
    id: "openai:gpt-4o",
    provider: "openai",
    name: "GPT-4o",
    description: "OpenAI's multimodal flagship",
    contextWindow: 128_000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: "openai:gpt-4o-mini",
    provider: "openai",
    name: "GPT-4o mini",
    description: "Fast and affordable",
    contextWindow: 128_000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: "openai:gpt-4.1",
    provider: "openai",
    name: "GPT-4.1",
    description: "Updated flagship",
    contextWindow: 1_000_000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: "anthropic:claude-opus-4-7",
    provider: "anthropic",
    name: "Claude Opus 4.7",
    description: "Anthropic's most capable",
    contextWindow: 200_000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: "anthropic:claude-sonnet-4-6",
    provider: "anthropic",
    name: "Claude Sonnet 4.6",
    description: "Balanced performance",
    contextWindow: 200_000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: "anthropic:claude-haiku-4-5-20251001",
    provider: "anthropic",
    name: "Claude Haiku 4.5",
    description: "Fast and cheap",
    contextWindow: 200_000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: "openrouter:meta-llama/llama-3.3-70b-instruct",
    provider: "openrouter",
    name: "Llama 3.3 70B",
    description: "Open-weight, via OpenRouter",
    contextWindow: 128_000,
    supportsVision: false,
    supportsTools: true,
  },
  {
    id: "openrouter:deepseek/deepseek-chat",
    provider: "openrouter",
    name: "DeepSeek Chat",
    description: "Strong reasoning, via OpenRouter",
    contextWindow: 64_000,
    supportsVision: false,
    supportsTools: true,
  },
  {
    id: "zen:glm-4.6",
    provider: "zen",
    name: "GLM 4.6",
    description: "Zhipu GLM via OpenCode Zen",
    contextWindow: 128_000,
    supportsVision: false,
    supportsTools: true,
  },
];

export const DEFAULT_MODEL_ID = "openai:gpt-4o-mini";

export function getModelInfo(id: string): ModelInfo | undefined {
  return MODELS.find((m) => m.id === id);
}

export function isKnownModel(id: string): boolean {
  return MODELS.some((m) => m.id === id);
}
