import { NextRequest, NextResponse } from 'next/server';
import {
  AIProviderError,
  buildPrompt,
  cleanResult,
  isNoteAction,
  resolveProvider,
  sandboxResult,
} from '@/lib/ai';

export async function POST(req: NextRequest) {
  try {
    const { action, content, language } = await req.json();

    if (!content) {
      return NextResponse.json({ error: 'Content is required for AI actions' }, { status: 400 });
    }
    if (!isNoteAction(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const provider = resolveProvider();
    if (provider) {
      try {
        const text = await provider.complete({ action, prompt: buildPrompt(action, content, language) });
        return NextResponse.json({ result: cleanResult(action, text) });
      } catch (error) {
        if (error instanceof AIProviderError && error.kind === 'refused') {
          return NextResponse.json(
            { error: 'The AI model declined this request. Try rewording it.', code: 'AI_REFUSED' },
            { status: 422 },
          );
        }
        const reason = error instanceof Error ? error.message : String(error);
        console.warn(`AI provider "${provider.id}" failed (${reason}). Using the sandbox fallback.`);
      }
    } else {
      console.warn('No AI provider is configured. Using the sandbox fallback.');
    }

    return NextResponse.json({ result: sandboxResult(action, content, language) });
  } catch (error: unknown) {
    console.error('AI Note Assist Error:', error);
    return NextResponse.json({ error: 'Failed to process AI request' }, { status: 500 });
  }
}
