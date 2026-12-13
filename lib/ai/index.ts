import { createAnthropicProvider } from './providers/anthropic';
import { createGroqProvider } from './providers/groq';
import type { AIProvider } from './types';

export { buildPrompt, cleanResult } from './prompts';
export { sandboxResult } from './sandbox';
export * from './types';

export const PROVIDER_IDS = ['anthropic', 'groq', 'sandbox'] as const;
export type ProviderId = (typeof PROVIDER_IDS)[number];

/**
 * Which provider powers the AI assistants, or null for the built-in sandbox.
 *
 * AI_PROVIDER picks one explicitly: "anthropic", "groq" or "sandbox".
 * Without it, the first configured provider wins: Groq if GROQ_API_KEY is
 * set, then Claude if ANTHROPIC_API_KEY is set, otherwise the sandbox.
 */
export function resolveProvider(env: NodeJS.ProcessEnv = process.env): AIProvider | null {
  const chosen = env.AI_PROVIDER?.trim().toLowerCase();

  if (chosen === 'sandbox') return null;
  if (chosen === 'anthropic') {
    return createAnthropicProvider({ apiKey: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL });
  }
  if (chosen === 'groq') {
    if (!env.GROQ_API_KEY) {
      console.warn('AI_PROVIDER is "groq" but GROQ_API_KEY is not set. Using the sandbox.');
      return null;
    }
    return createGroqProvider(env.GROQ_API_KEY, env.GROQ_MODEL || undefined);
  }
  if (chosen) {
    console.warn(`Unknown AI_PROVIDER "${chosen}". Use one of: ${PROVIDER_IDS.join(', ')}. Using the sandbox.`);
    return null;
  }

  if (env.GROQ_API_KEY) return createGroqProvider(env.GROQ_API_KEY, env.GROQ_MODEL || undefined);
  if (env.ANTHROPIC_API_KEY) {
    return createAnthropicProvider({ apiKey: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL });
  }
  return null;
}
