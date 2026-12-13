import { afterEach, describe, expect, it, vi } from 'vitest';

const complete = vi.fn();
vi.mock('@/lib/ai/providers/anthropic', () => ({
  createAnthropicProvider: () => ({ id: 'anthropic', complete }),
}));

import { AIProviderError } from '@/lib/ai';
import { POST } from './route';

const call = (body: unknown) =>
  POST(new Request('http://localhost/api/ai/note-assist', { method: 'POST', body: JSON.stringify(body) }) as never);

describe('POST /api/ai/note-assist', () => {
  afterEach(() => {
    complete.mockReset();
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.AI_PROVIDER;
  });

  it('rejects missing content and unknown actions', async () => {
    expect((await call({ action: 'summarize' })).status).toBe(400);
    expect((await call({ action: 'nope', content: 'x' })).status).toBe(400);
  });

  it('answers from the sandbox when no provider is configured', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await call({ action: 'polish-selection', content: 'abc' });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ result: 'Processed content: abc' });
  });

  it('uses Claude when configured, and cleans tag answers', async () => {
    process.env.ANTHROPIC_API_KEY = 'k';
    complete.mockResolvedValue('```json\n["Ideas"]\n```');
    const res = await call({ action: 'suggest-tags', content: 'my note' });
    expect(await res.json()).toEqual({ result: '["Ideas"]' });
    expect(complete.mock.calls[0][0].prompt).toContain('my note');
  });

  it('falls back to the sandbox when the provider is unavailable', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    process.env.ANTHROPIC_API_KEY = 'k';
    complete.mockRejectedValue(new AIProviderError('unavailable', 'anthropic', 'down'));
    const res = await call({ action: 'polish-selection', content: 'abc' });
    expect(await res.json()).toEqual({ result: 'Processed content: abc' });
  });

  it('tells the user when the model declines, instead of showing sample text', async () => {
    process.env.ANTHROPIC_API_KEY = 'k';
    complete.mockRejectedValue(new AIProviderError('refused', 'anthropic', 'declined'));
    const res = await call({ action: 'summarize', content: 'x' });
    expect(res.status).toBe(422);
    expect((await res.json()).code).toBe('AI_REFUSED');
  });
});
