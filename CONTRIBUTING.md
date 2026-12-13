# Contributing to Open Note

Thanks for helping build Open Note. Contributions of every size are welcome: a typo fix, a bug report, a new AI provider, or a design improvement.

## Where to start

- **Good first issues:** look for the [`good first issue`](https://github.com/Mplanner12/Open-note/labels/good%20first%20issue) label. These are small, well-described and don't need deep knowledge of the codebase.
- **Bigger pieces:** issues labelled [`help wanted`](https://github.com/Mplanner12/Open-note/labels/help%20wanted) are open for anyone to pick up. The AI provider work (`ai-providers`) is the current priority.
- **Your own idea:** open an issue first and describe the problem it solves, so we can agree on the approach before you write code.

Comment on an issue to say you're taking it, so two people don't build the same thing.

## Set up

```bash
git clone https://github.com/<your-username>/Open-note.git
cd Open-note
npm install
npm run dev
```

You don't need any accounts or keys to work on most of the app:

- Without `MONGODB_URI`, data is stored in a local file (`local_db.json`, created on first run and ignored by git).
- Without an AI key, the AI features use a built-in sandbox that returns sample answers.

To use a real model, create `.env.local` with the keys you need (see the README).

## How the code is organised

| Folder | What's there |
|---|---|
| `app/` | Next.js App Router pages and API routes. `app/api/ai/note-assist/route.ts` is the AI endpoint. |
| `components/` | The editor, note list, AI sidebar and shared UI. |
| `lib/` | Auth, the MongoDB connection and the local JSON fallback (`dbFallback.ts`). |
| `lib/ai/` | The AI provider interface (`types.ts`), providers in `providers/`, prompts, and the sandbox. |
| `models/` | The Note and User models. |

## Adding an AI provider

Every provider implements one interface in `lib/ai/types.ts`:

```ts
interface AIProvider {
  readonly id: string;
  complete(request: { action: NoteAction; prompt: string }): Promise<string>;
}
```

1. Add `lib/ai/providers/<name>.ts` that returns an `AIProvider`. Use the provider's official SDK.
2. Throw `AIProviderError` with kind `"unavailable"` (network, rate limit, server error), `"misconfigured"` (bad key or model) or `"refused"` (the model declined). The route falls back to the sandbox for the first two and tells the user for the third.
3. Register it in `resolveProvider()` in `lib/ai/index.ts`, and document its settings in the README.
4. Add tests with the SDK mocked, like `lib/ai/ai.test.ts`, so they run without a key.

`lib/ai/providers/anthropic.ts` is a complete example.

## Making a pull request

1. Fork the repo and branch from `main` (for example `feat/anthropic-provider` or `fix/autosave-status`).
2. Keep each pull request to one change. Small pull requests are reviewed faster.
3. Match the existing style: TypeScript, Tailwind, and the components in `components/`.
4. Run `npm test`, `npm run lint` and `npm run build` before you push.
5. Fill in the pull request template: what changed, why, how you tested it, and screenshots for anything visual.

## Ground rules

- Never commit secrets. Keep API keys and connection strings in `.env.local`, which git ignores.
- Never commit real personal data, including `local_db.json`.
- Be kind and constructive. See the [Code of Conduct](CODE_OF_CONDUCT.md).
- Report security problems privately. See [SECURITY.md](SECURITY.md).
