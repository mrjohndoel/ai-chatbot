import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";

import { isKnownModel } from "./models";

let _openai: ReturnType<typeof createOpenAI> | null = null;
function openaiProvider() {
  if (_openai) return _openai;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
  _openai = createOpenAI({ apiKey });
  return _openai;
}

let _anthropic: ReturnType<typeof createAnthropic> | null = null;
function anthropicProvider() {
  if (_anthropic) return _anthropic;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
  _anthropic = createAnthropic({ apiKey });
  return _anthropic;
}

let _openrouter: ReturnType<typeof createOpenRouter> | null = null;
function openrouterProvider() {
  if (_openrouter) return _openrouter;
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not set");
  _openrouter = createOpenRouter({ apiKey });
  return _openrouter;
}

let _zen: ReturnType<typeof createOpenAICompatible> | null = null;
function zenProvider() {
  if (_zen) return _zen;
  const apiKey = process.env.OPENCODE_ZEN_API_KEY;
  const baseURL =
    process.env.OPENCODE_ZEN_BASE_URL ?? "https://opencode.ai/zen/v1";
  if (!apiKey) throw new Error("OPENCODE_ZEN_API_KEY is not set");
  _zen = createOpenAICompatible({
    name: "opencode-zen",
    baseURL,
    apiKey,
  });
  return _zen;
}

export function getModel(modelId: string) {
  if (!isKnownModel(modelId)) {
    throw new Error(`Unknown model: ${modelId}`);
  }
  const colon = modelId.indexOf(":");
  const provider = modelId.slice(0, colon);
  const model = modelId.slice(colon + 1);
  switch (provider) {
    case "openai":
      return openaiProvider()(model);
    case "anthropic":
      return anthropicProvider()(model);
    case "openrouter":
      return openrouterProvider()(model);
    case "zen":
      return zenProvider()(model);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
