import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.fn();

vi.mock('@anthropic-ai/sdk', async () => {
  const actual = await vi.importActual<typeof import('@anthropic-ai/sdk')>('@anthropic-ai/sdk');
  class FakeAnthropic {
    beta = { messages: { create } };
    static AuthenticationError = actual.default.AuthenticationError;
    static PermissionDeniedError = actual.default.PermissionDeniedError;
    static NotFoundError = actual.default.NotFoundError;
    static BadRequestError = actual.default.BadRequestError;
    static RateLimitError = actual.default.RateLimitError;
    static APIError = actual.default.APIError;
  }
  return { default: FakeAnthropic };
});

import Anthropic from '@anthropic-ai/sdk';
import { AIProviderError, buildPrompt, cleanResult, resolveProvider, sandboxResult } from '@/lib/ai';
import { createAnthropicProvider } from '@/lib/ai/providers/anthropic';

const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;

const textReply = (text: string, extra: Record<string, unknown> = {}) => ({
  content: [{ type: 'text', text }],
  stop_reason: 'end_turn',
  stop_details: null,
  ...extra,
});

describe('resolveProvider', () => {
  it('uses the sandbox when nothing is configured', () => {
    expect(resolveProvider(env({}))).toBeNull();
  });

  it('keeps Groq first when its key is set (unchanged behaviour)', () => {
    expect(resolveProvider(env({ GROQ_API_KEY: 'g', ANTHROPIC_API_KEY: 'a' }))?.id).toBe('groq');
  });

  it('uses Claude when only ANTHROPIC_API_KEY is set', () => {
    expect(resolveProvider(env({ ANTHROPIC_API_KEY: 'a' }))?.id).toBe('anthropic');
  });

  it('honours AI_PROVIDER', () => {
    const both = env({ AI_PROVIDER: 'anthropic', GROQ_API_KEY: 'g', ANTHROPIC_API_KEY: 'a' });
    expect(resolveProvider(both)?.id).toBe('anthropic');
    expect(resolveProvider(env({ AI_PROVIDER: 'sandbox', GROQ_API_KEY: 'g' }))).toBeNull();
  });

  it('falls back to the sandbox for an unknown provider or a missing Groq key', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveProvider(env({ AI_PROVIDER: 'nope' }))).toBeNull();
    expect(resolveProvider(env({ AI_PROVIDER: 'groq' }))).toBeNull();
  });
});

describe('prompts and results', () => {
  it('builds a prompt for every action', () => {
    for (const action of ['suggest-tags', 'summarize', 'autocomplete', 'translate', 'polish', 'polish-selection'] as const) {
      expect(buildPrompt(action, 'hello', 'fr')).toContain('hello');
    }
    expect(buildPrompt('translate', 'hi', 'fr')).toContain('French');
  });

  it('strips code fences from tag answers only', () => {
    expect(cleanResult('suggest-tags', '```json\n["A","B"]\n```')).toBe('["A","B"]');
    expect(cleanResult('suggest-tags', '```\n["A"]\n```')).toBe('["A"]');
    expect(cleanResult('summarize', '```code```')).toBe('```code```');
  });

  it('has a sandbox answer for every action', () => {
    expect(JSON.parse(sandboxResult('suggest-tags', 'x'))).toBeInstanceOf(Array);
    expect(sandboxResult('polish-selection', 'abc')).toBe('Processed content: abc');
  });
});

describe('Anthropic provider', () => {
  beforeEach(() => create.mockReset());
  afterEach(() => {
    delete process.env.ANTHROPIC_MODEL;
    delete process.env.ANTHROPIC_EFFORT;
  });

  it('returns the text and asks for claude-sonnet-5-5 with refusal fallback on', async () => {
    create.mockResolvedValue(textReply('Hello '));
    const provider = createAnthropicProvider({ apiKey: 'k' });
    await expect(provider.complete({ action: 'summarize', prompt: 'p' })).resolves.toBe('Hello ');
    const [params, options] = create.mock.calls[0];
    expect(params.model).toBe('claude-sonnet-5-5');
    expect(params.betas).toEqual(['server-side-fallback-2026-07-01']);
    expect(params.fallbacks).toBe('default');
    expect(params.messages).toEqual([{ role: 'user', content: 'p' }]);
    expect(params.output_config).toBeUndefined();
    expect(options.timeout).toBe(60_000);
  });

  it('joins several text blocks and skips thinking blocks', async () => {
    create.mockResolvedValue({ content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'a' }, { type: 'text', text: 'b' }], stop_reason: 'end_turn' });
    await expect(createAnthropicProvider({ apiKey: 'k' }).complete({ action: 'polish', prompt: 'p' })).resolves.toBe('ab');
  });

  it('uses low effort and a shorter timeout for autocomplete', async () => {
    create.mockResolvedValue(textReply('next'));
    await createAnthropicProvider({ apiKey: 'k' }).complete({ action: 'autocomplete', prompt: 'p' });
    const [params, options] = create.mock.calls[0];
    expect(params.output_config).toEqual({ effort: 'low' });
    expect(options.timeout).toBe(15_000);
  });

  it('respects ANTHROPIC_MODEL and ANTHROPIC_EFFORT', async () => {
    process.env.ANTHROPIC_MODEL = 'claude-opus-5-5';
    process.env.ANTHROPIC_EFFORT = 'high';
    create.mockResolvedValue(textReply('x'));
    await createAnthropicProvider({ apiKey: 'k' }).complete({ action: 'autocomplete', prompt: 'p' });
    expect(create.mock.calls[0][0].model).toBe('claude-opus-5-5');
    expect(create.mock.calls[0][0].output_config).toEqual({ effort: 'high' });
  });

  it('reports a refusal as "refused"', async () => {
    create.mockResolvedValue({ content: [], stop_reason: 'refusal', stop_details: { type: 'refusal', category: 'cyber', explanation: null } });
    const error = await createAnthropicProvider({ apiKey: 'k' }).complete({ action: 'summarize', prompt: 'p' }).catch((e) => e);
    expect(error).toBeInstanceOf(AIProviderError);
    expect(error.kind).toBe('refused');
    expect(error.message).toContain('cyber');
  });

  it('maps a bad key to "misconfigured" and a rate limit to "unavailable"', async () => {
    const headers = new Headers();
    create.mockRejectedValueOnce(new Anthropic.AuthenticationError(401, { type: 'error' }, 'bad key', headers));
    const auth = await createAnthropicProvider({ apiKey: 'k' }).complete({ action: 'summarize', prompt: 'p' }).catch((e) => e);
    expect(auth.kind).toBe('misconfigured');

    create.mockRejectedValueOnce(new Anthropic.RateLimitError(429, { type: 'error' }, 'slow down', headers));
    const limited = await createAnthropicProvider({ apiKey: 'k' }).complete({ action: 'summarize', prompt: 'p' }).catch((e) => e);
    expect(limited.kind).toBe('unavailable');
  });

  it('maps a network failure to "unavailable"', async () => {
    create.mockRejectedValueOnce(new Error('ECONNRESET'));
    const error = await createAnthropicProvider({ apiKey: 'k' }).complete({ action: 'summarize', prompt: 'p' }).catch((e) => e);
    expect(error.kind).toBe('unavailable');
  });
});
