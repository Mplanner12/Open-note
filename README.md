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
*   **LLM provider:** Groq (Llama-3.3-70b-versatile), with a local sandbox fallback
*   **Data:** MongoDB through Mongoose, or a local JSON file when `MONGODB_URI` isn't set

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment variables
Create a `.env.local` file in the root directory:
```env
GROQ_API_KEY=your-groq-api-key
NEXTAUTH_SECRET=your-nextauth-secret
# MongoDB Connection String (Optional, fallback to Local JSON DB if not set)
MONGODB_URI=mongodb://localhost:27017/open-note
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to experience Open Note.

---

## Project Structure

```
app/          Next.js App Router pages and API routes (app/api/ai/note-assist is the AI endpoint)
components/   UI components
lib/          Auth, MongoDB connection and the local JSON fallback (dbFallback.ts)
models/       Note and User models
types/        Shared TypeScript types
```

---

## Contributing

Open Note is built in the open, and contributions of every size help: a typo fix, a bug report, a new AI helper or a design improvement.

### Ways to help
*   **Report a bug:** open an [issue](https://github.com/Mplanner12/Open-note/issues) with the steps to reproduce it, what you expected and what happened.
*   **Suggest a feature:** open an issue describing the problem it solves before you start building, so we can agree on the approach.
*   **Improve the docs:** README fixes and clearer setup steps are always welcome.
*   **Write code:** look for issues labelled `good first issue` or `help wanted`, or pick up anything unassigned.

### Making a pull request
1.  Fork the repository and create a branch from `main` (for example `fix/autosave-status` or `feat/note-export`).
2.  Follow the [Getting Started](#getting-started) steps. You don't need MongoDB or a Groq key to work on most of the app: without `MONGODB_URI` it uses a local JSON file, and the AI falls back to a local sandbox.
3.  Keep each pull request to one change, and match the existing code style (TypeScript, Tailwind, the components in `components/`).
4.  Run `npm run lint` and `npm run build` before you push.
5.  Open the pull request against `main`, describe what changed and why, and add screenshots for anything visual.

### Ground rules
*   Be kind and constructive in issues and reviews.
*   Never commit secrets: keep API keys and connection strings in `.env.local`, which git ignores.
*   Don't commit real personal data in test files or the local database.
