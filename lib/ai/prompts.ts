import type { NoteAction } from './types';

const LANGUAGES: Record<string, string> = {
  ar: 'Arabic',
  az: 'Azerbaijani',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  zh: 'Chinese',
  ja: 'Japanese',
};

/** The prompt for each note action. Shared by every provider. */
export function buildPrompt(action: NoteAction, content: string, language?: string): string {
  switch (action) {
    case 'suggest-tags':
      return `You are a professional assistant. Analyze this note content and recommend 3 to 5 simple, relevant tags (e.g. "Ideas", "Marketing", "Feature", "Refactor", "Design"). Return ONLY a raw JSON string array like ["Tag1", "Tag2", "Tag3"]. No other text, no markdown formatting, no code blocks, no prefix.

      Content: ${content.substring(0, 3000)}`;
    case 'summarize':
      return `Provide a concise, professional bulleted summary / TL;DR of this note. Use markdown formatting:

      Content: ${content}`;
    case 'autocomplete':
      return `Continue the following text with one or two natural, concise sentences that logically follow. Return only the continuation — do not repeat any of the input text, do not add headings or bullet points:\n\n${content}`;
    case 'translate': {
      const target = LANGUAGES[language ?? ''] ?? 'English';
      return `Translate the following text into ${target}. Return ONLY the translation, no explanation or introductory text:\n\nText: ${content}`;
    }
    case 'polish':
      return `Format and polish the following raw notes into a professional, well-structured document using clean markdown layout (headers, bullet points, next steps). Provide only the markdown content, no extra talk:\n\nDetails: ${content}`;
    case 'polish-selection':
      return `Improve the spelling, grammar, flow, and tone of the following highlighted text. Keep the response concise and maintain the original paragraph/sentence structure. Do NOT add headings, markdown titles (#), tags, next steps, or bullet points unless they were already present. Return ONLY the polished text, with no introductory or meta text:\n\nText: ${content}`;
  }
}

/** Tidy a model's answer for the action, the same way for every provider. */
export function cleanResult(action: NoteAction, text: string): string {
  if (action !== 'suggest-tags') return text;
  let result = text.trim();
  const fence = result.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  if (fence) result = fence[1].trim();
  return result;
}
