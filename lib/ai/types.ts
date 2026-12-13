/** The note actions the AI assistants support. */
export const NOTE_ACTIONS = [
  'suggest-tags',
  'summarize',
  'autocomplete',
  'translate',
  'polish',
  'polish-selection',
] as const;

export type NoteAction = (typeof NOTE_ACTIONS)[number];

export function isNoteAction(value: unknown): value is NoteAction {
  return typeof value === 'string' && (NOTE_ACTIONS as readonly string[]).includes(value);
}

/** One request to a model: the finished prompt and the action it serves. */
export interface CompletionRequest {
  action: NoteAction;
  prompt: string;
}

/**
 * An AI provider turns a prompt into text. Adding a provider means adding one
 * file in lib/ai/providers/ that implements this, and one line in
 * lib/ai/index.ts.
 */
export interface AIProvider {
  /** Short id used in AI_PROVIDER and in logs, e.g. "groq" or "anthropic". */
  readonly id: string;
  complete(request: CompletionRequest): Promise<string>;
}

/**
 * Why a provider call failed.
 * - "unavailable": network error, timeout, rate limit or server error. The
 *   route falls back to the sandbox so the editor keeps working.
 * - "refused": the model declined the request. The route tells the user
 *   instead of showing sample text.
 * - "misconfigured": a bad key or model name. Falls back to the sandbox, and
 *   the log says what to fix.
 */
export type AIProviderErrorKind = 'unavailable' | 'refused' | 'misconfigured';

export class AIProviderError extends Error {
  constructor(
    readonly kind: AIProviderErrorKind,
    readonly provider: string,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = 'AIProviderError';
  }
}
