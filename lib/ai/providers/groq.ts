import { AIProviderError, type AIProvider, type CompletionRequest } from '../types';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';
const TIMEOUT_MS = 6000;

/** Groq's hosted Llama models. Set GROQ_API_KEY (and optionally GROQ_MODEL). */
export function createGroqProvider(apiKey: string, model = process.env.GROQ_MODEL || DEFAULT_MODEL): AIProvider {
  return {
    id: 'groq',
    async complete({ prompt }: CompletionRequest): Promise<string> {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
      let response: Response;
      try {
        response = await fetch(GROQ_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
          }),
          signal: controller.signal,
        });
      } catch (err) {
        throw new AIProviderError('unavailable', 'groq', 'Groq timed out or could not be reached', { cause: err });
      } finally {
        clearTimeout(timeoutId);
      }

      if (response.status === 401 || response.status === 403) {
        throw new AIProviderError('misconfigured', 'groq', `Groq rejected the API key (HTTP ${response.status})`);
      }
      if (!response.ok) {
        throw new AIProviderError('unavailable', 'groq', `Groq returned HTTP ${response.status}`);
      }
      const data = await response.json();
      return data.choices?.[0]?.message?.content || '';
    },
  };
}
