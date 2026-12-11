# AI Workplace Productivity Assistant

A clean dashboard app with a sidebar and three working AI tools. No accounts, no database; chat history stays in the browser.

## Pages
- **Dashboard** (`/`): welcome, three tool cards linking to each tool.
- **Meeting Notes Summarizer** (`/meetings`): paste notes → structured Markdown: Summary, Key Decisions, Action Items table (task, owner, deadline). Missing owners/deadlines marked "Not specified".
- **Research Assistant** (`/research`): tabs for Topic, Pasted Article, URL → Summary, Key Insights, exactly 3 Actionable Recommendations. URLs are fetched on the server and their text passed to the AI; unreadable pages show a clear message.
- **Workplace Chatbot** (`/chat`): starter prompts, streaming replies, concise professional tone, conversation saved in localStorage with a "New chat"/clear button.

## Shared behaviour
- Every AI result appears in an editable Markdown text area with Edit/Preview toggle, Copy, and Export (.md download). Chat messages get Copy, plus "Export conversation".
- "Refine" box under each result: give an instruction ("make it shorter") to rework the current (edited) text.
- Streaming output, loading state, Stop button, friendly errors (out of credits, rate limit, not connected) while keeping the user's input.
- Persistent pale-amber disclaimer bar: "AI-generated content may be inaccurate. Verify important information."

## Design
Slate/off-white background, light grey collapsible sidebar (icon strip when collapsed, sheet on mobile), white cards, charcoal text, subtle grey borders, indigo primary buttons, warm sand disclaimer. Inter font.

## Technical details
- AI via Lovable AI Gateway (`@lovable.dev/ai-gateway`, default chat model on Responses surface, streaming) called from TanStack server routes. This is not a separate backend or database — the key stays server-side, which is required for security; a pure browser-only call would expose the key. `LOVABLE_API_KEY` set up with the managed key tool.
- Structured system prompts per tool with fixed Markdown section headings.
- Routes: `src/routes/index.tsx`, `meetings.tsx`, `research.tsx`, `chat.tsx`; API routes `src/routes/api/generate.ts` (tool + input + optional refine) and `api/chat.ts`.
- Shared components: `AppSidebar`, `DisclaimerBar`, `OutputEditor` (react-markdown preview, copy, export), `useStreamingGeneration` hook.
- localStorage access guarded for SSR.
