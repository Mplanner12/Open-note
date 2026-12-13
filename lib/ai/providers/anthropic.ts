import Anthropic from '@anthropic-ai/sdk';
import { AIProviderError, type AIProvider, type CompletionRequest, type NoteAction } from '../types';

const DEFAULT_MODEL = 'claude-sonnet-5-5';

/**
 * Effort per action. Autocomplete runs while someone types, so it asks for
 * the quickest answer; everything else uses the model's default.
 * Override for every action with ANTHROPIC_EFFORT.
 */
const EFFORT: Partial<Record<NoteAction, Anthropic.Beta.Messages.BetaOutputConfig['effort']>> = {
  autocomplete: 'low',
};

/** Autocomplete is shown inline, so it gives up sooner than the other actions. */
const TIMEOUT_MS: Partial<Record<NoteAction, number>> = { autocomplete: 15_000 };
const DEFAULT_TIMEOUT_MS = 60_000;

type Effort = NonNullable<Anthropic.Beta.Messages.BetaOutputConfig['effort']>;
const EFFORTS: readonly Effort[] = ['low', 'medium', 'high', 'xhigh', 'max'];

function effortFor(action: NoteAction): Effort | undefined {
  const override = process.env.ANTHROPIC_EFFORT as Effort | undefined;
  if (override && EFFORTS.includes(override)) return override;
  return EFFORT[action] ?? undefined;
}

/**
 * Anthropic Claude through the official SDK.
 * Credentials: ANTHROPIC_API_KEY (or an `ant auth login` profile).
 * Model: ANTHROPIC_MODEL, default claude-sonnet-5-5. Any Claude model id works,
 * for example claude-opus-5-5 or claude-haiku-5-5.
 *
 * Server-side refusal fallback is on ("default"): if the model declines a
 * request on safety grounds, the API retries it on a fallback model within
 * the same call. Only a refusal from the whole chain reaches the user.
 */
export function createAnthropicProvider(options: { apiKey?: string; model?: string } = {}): AIProvider {
  const client = new Anthropic({
    ...(options.apiKey ? { apiKey: options.apiKey } : {}),
    maxRetries: 1,
  });
  const model = options.model || process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;

  return {
    id: 'anthropic',
    async complete({ action, prompt }: CompletionRequest): Promise<string> {
      const effort = effortFor(action);
      let response: Anthropic.Beta.Messages.BetaMessage;
      try {
        response = await client.beta.messages.create(
          {
            model,
            max_tokens: 16000,
            betas: ['server-side-fallback-2026-07-01'],
            fallbacks: 'default',
            ...(effort ? { output_config: { effort } } : {}),
            messages: [{ role: 'user', content: prompt }],
          },
          { timeout: TIMEOUT_MS[action] ?? DEFAULT_TIMEOUT_MS },
        );
      } catch (error) {
        if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
          throw new AIProviderError('misconfigured', 'anthropic', 'Anthropic rejected the credentials. Check ANTHROPIC_API_KEY.', { cause: error });
        }
        if (error instanceof Anthropic.NotFoundError || error instanceof Anthropic.BadRequestError) {
          throw new AIProviderError('misconfigured', 'anthropic', `Anthropic rejected the request (${error.status}). Check ANTHROPIC_MODEL ("${model}").`, { cause: error });
        }
        if (error instanceof Anthropic.RateLimitError) {
          throw new AIProviderError('unavailable', 'anthropic', 'Anthropic rate limit reached.', { cause: error });
        }
        if (error instanceof Anthropic.APIError) {
          throw new AIProviderError('unavailable', 'anthropic', `Anthropic API error${error.status ? ` (${error.status})` : ''}.`, { cause: error });
        }
        throw new AIProviderError('unavailable', 'anthropic', 'Anthropic could not be reached.', { cause: error });
      }

      if (response.stop_reason === 'refusal') {
        const category = response.stop_details?.category ?? 'unspecified';
        throw new AIProviderError('refused', 'anthropic', `Claude declined this request (category: ${category}).`);
      }

      return response.content
        .filter((block): block is Anthropic.Beta.Messages.BetaTextBlock => block.type === 'text')
        .map((block) => block.text)
        .join('');
    },
  };
}
