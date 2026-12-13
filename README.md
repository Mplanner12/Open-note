# Open Note — Collaborative Workspace & AI Notes

Open Note is a modern, high-performance, distraction-free collaborative workspace for drafting notes, brainstorming ideas, and building a synchronized team knowledge base. Featuring a sleek, data-dense design system, a fully integrated Markdown engine, and state-of-the-art AI helpers.

**Open Note is open source and open to contributions.** Anyone can use it, study it, change it and share it. Bug reports, feature ideas, documentation fixes and pull requests are all welcome; see [Contributing](#contributing) to get started.

## Features

### 1. Unified Workspace & Note Browser
*   **Dynamic Filtering:** Filter notes by folders (Engineering, Design, Product, Marketing, Personal, General), search by title/tags/content, and sort by date or alphabetical order.
*   **Sticky & Starred Notes:** Pin critical notes to the top of your sidebar and star frequently accessed items for rapid context switching.
*   **Responsive Side-by-Side Panels:** Seamless multi-column layout on desktop that collapses elegantly into single-view navigation on mobile devices.

### 2. Markdown Editor & Layout Toggle
*   **Source View:** Write raw notes using simple markdown syntax (headers, bullets, dividers) in a distraction-free text editor.
*   **Live Preview:** Toggle from raw text to rendered HTML view instantly.
*   **Auto-Save & Status Indicators:** Changes auto-save in the background with sleek status indicators (Saved, Unsaved Changes, Saving).

### 3. Integrated AI Note Assistants
*   **Inline Ghost Autocomplete:** Generates smart sentence completions inline as you type. Accept with `Tab` or dismiss with `Esc`.
*   **Interactive Selection Toolbar:** Highlight any text inside the editor to activate a floating toolbar.
    *   **Polish:** Clean grammar, spelling, flow, and formatting.
    *   **Summarize:** Append a TL;DR summary block right beneath the selection.
    *   **Translate:** Translate to Spanish, French, German, Chinese, Japanese, Arabic, and more.
*   **Assistant Sidebar Panel:** A collapsible side drawer to discuss ideas, expand outlines, and refine documents.

### 4. Enterprise Knowledge Base
*   **Shared Visibility:** Toggle visibility from private to shared to instantly publish articles to the organization's Knowledge Base.
*   **Read-Only Safe Mode:** Shared notes from other members are presented in read-only preview mode to ensure information security.

### 5. Volatile Guest Session
*   **Instant Access:** Try out all workspace features without registering an account.
*   **Warning Strips:** Prominent notifications warn users about note volatility and provide quick call-to-action paths to register accounts and persist notes.

---

## Technical Stack

*   **Framework:** Next.js (App Router)
*   **Runtime:** React 19, TypeScript
*   **Styles:** Tailwind CSS (Modern HSL Color Tokens)
*   **Icons:** Lucide React
*   **LLM providers:** Anthropic Claude (official `@anthropic-ai/sdk`, default `claude-sonnet-5-5`, any Claude model selectable) and Groq (Llama-3.3-70b-versatile), behind one provider interface in `lib/ai/`, with a local sandbox fallback. OpenAI is next on the [roadmap](#roadmap).
*   **Data:** MongoDB through Mongoose, or a local JSON file when `MONGODB_URI` isn't set
*   **Tests:** Vitest (`npm test`)

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment variables
Everything is optional: without any keys the app stores notes in a local JSON file and the AI features answer from a built-in sandbox. Create a `.env.local` file in the root directory for what you want to turn on:
```env
NEXTAUTH_SECRET=your-nextauth-secret

# Storage (optional; without it notes are saved to local_db.json)
MONGODB_URI=mongodb://localhost:27017/open-note

# AI provider (optional): "anthropic", "groq" or "sandbox".
# Without AI_PROVIDER, the first configured key wins: Groq, then Anthropic.
AI_PROVIDER=anthropic

# Anthropic Claude
ANTHROPIC_API_KEY=your-anthropic-api-key
ANTHROPIC_MODEL=claude-sonnet-5-5   # optional, this is the default; any Claude model works (e.g. claude-opus-5-5, claude-haiku-5-5)
ANTHROPIC_EFFORT=                 # optional: low, medium, high, xhigh or max

# Groq
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=llama-3.3-70b-versatile   # optional, this is the default
```

With Claude, autocomplete runs at low effort so it keeps up with typing, and the other actions use the model's default. If Claude declines a request, the API first retries it on a fallback model (server-side refusal fallback); if the whole chain declines, the editor tells you instead of inserting sample text. If a provider is unreachable or misconfigured, the sandbox answers and the server log says what to fix.

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to experience Open Note.

---

## Project Structure

```
app/          Next.js App Router pages and API routes (app/api/ai/note-assist is the AI endpoint)
lib/ai/       AI provider interface, providers (Claude, Groq), prompts and the sandbox
components/   UI components
lib/          Auth, MongoDB connection and the local JSON fallback (dbFallback.ts)
models/       Note and User models
types/        Shared TypeScript types
```

---

## Roadmap

Open Note aims to be the open, model-agnostic notes workspace: bring whichever model you like and keep your notes in your own hands. Help is welcome on all of these:

*   ~~**AI provider layer**~~ and ~~**Anthropic Claude provider**~~: done. Pick the provider and model in `.env.local`.
*   **OpenAI provider:** one new file in `lib/ai/providers/` (see the contributing guide).
*   **Streaming answers:** show AI output as it's written instead of all at once.
*   **MCP server:** let AI assistants such as Claude read and write your notes through the Model Context Protocol, with your permission.
*   **Stronger password hashing:** move to a modern setting, and upgrade existing accounts at their next sign in.
*   **Tests:** a test suite for the API routes and the editor.
*   **Export:** download notes as Markdown files.

Each item has an issue: see the [`help wanted`](https://github.com/Mplanner12/Open-note/labels/help%20wanted) and [`good first issue`](https://github.com/Mplanner12/Open-note/labels/good%20first%20issue) labels.

---

## Contributing

Open Note is built in the open, and contributions of every size are welcome: from individuals, and from teams at AI companies who want their models to work well in a real notes app.

*   Read the [contributing guide](CONTRIBUTING.md) to set up and open your first pull request. You don't need any accounts or API keys to start.
*   Pick an issue labelled [`good first issue`](https://github.com/Mplanner12/Open-note/labels/good%20first%20issue) or [`help wanted`](https://github.com/Mplanner12/Open-note/labels/help%20wanted), or open one with your idea.
*   Follow the [Code of Conduct](CODE_OF_CONDUCT.md), and report security problems privately as described in [SECURITY.md](SECURITY.md).
