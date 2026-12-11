import { useState } from "react";
import {
  FileText,
  ScanSearch,
  ArrowRight,
  WandSparkles,
  Lightbulb,
  Square,
  RotateCcw,
  Check,
  AlignLeft,
} from "lucide-react";
import { useStreamingGeneration } from "../hooks/use-streaming-generation";
import { OutputEditor } from "./output-editor";
export function ToolPage({
  tool,
  mode = "topic",
  onMode,
}: {
  tool: "meetings" | "research";
  mode?: "topic" | "article" | "url";
  onMode?: (mode: "topic" | "article" | "url") => void;
}) {
  const meeting = tool === "meetings";
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const ai = useStreamingGeneration();
  async function generate(refine?: string) {
    if (!input.trim() || ai.loading) return;
    await ai.run(
      "/api/generate",
      { tool, input, mode, ...(refine ? { refine, current: result } : {}) },
      setResult,
    );
  }
  const sample = meeting
    ? "Product team sync — 10 December\nThe team agreed to launch the updated onboarding flow next Friday. Maya will prepare the release checklist by Wednesday. Daniel will review the help articles by Thursday. We discussed customer feedback about unclear setup steps. A follow-up meeting will be arranged; no owner was assigned."
    : "How can a small remote team reduce unnecessary meetings while keeping everyone aligned?";
  return (
    <div className="page tool-page">
      <div className="page-eyebrow">
        <span className="eyebrow-line" />
        {meeting ? "FROM CONVERSATION TO CLARITY" : "LESS SEARCHING. MORE UNDERSTANDING."}
      </div>
      <div className="tool-page-heading">
        <span className={`tool-icon ${meeting ? "lavender" : "mint"}`}>
          {meeting ? <FileText size={25} /> : <ScanSearch size={25} />}
        </span>
        <div>
          <h1>{meeting ? "Meeting notes" : "Research assistant"}</h1>
          <p>
            {meeting
              ? "Turn the conversation into a clear plan of action."
              : "Make sense of information. Find your next move."}
          </p>
        </div>
      </div>
      <div className="work-grid">
        <section className="panel input-panel">
          <div className="panel-heading">
            <div>
              <h2>{meeting ? "Bring your notes" : "What are you exploring?"}</h2>
              <p>
                {meeting
                  ? "Messy notes are welcome. We'll organize the details."
                  : "Start with a topic, an article, or a website."}
              </p>
            </div>
            <AlignLeft size={19} />
          </div>
          {!meeting && (
            <div className="input-tabs" role="tablist" aria-label="Research input type">
              {(["topic", "article", "url"] as const).map((value) => (
                <button
                  key={value}
                  role="tab"
                  aria-selected={mode === value}
                  onClick={() => {
                    onMode?.(value);
                    setInput("");
                  }}
                  disabled={ai.loading}
                >
                  {value === "topic"
                    ? "Topic"
                    : value === "article"
                      ? "Pasted article"
                      : "Website URL"}
                </button>
              ))}
            </div>
          )}
          <label className="field-label" htmlFor="tool-input">
            {meeting
              ? "Meeting notes"
              : mode === "url"
                ? "Public website URL"
                : mode === "article"
                  ? "Article text"
                  : "Research topic"}
          </label>
          <textarea
            id="tool-input"
            className="source-textarea"
            maxLength={60000}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              meeting
                ? "Paste your meeting notes here…\n\nInclude key discussions, names, decisions, and dates. Rough notes or a full transcript both work."
                : mode === "url"
                  ? "https://example.com/article\n\nUse a public page that doesn't require sign-in."
                  : mode === "article"
                    ? "Paste the article you'd like to understand…"
                    : "What would you like to learn about?\n\nFor example: How can a remote team make meetings more effective?"
            }
          />
          <div className="input-caption">
            <span>{input.length.toLocaleString()} / 60,000 characters</span>
            <button
              disabled={ai.loading}
              className="text-button"
              onClick={() => {
                setInput(sample);
                if (!meeting) onMode?.("topic");
              }}
            >
              Try an example
            </button>
          </div>
          <div className="input-actions">
            <button
              className="text-button"
              disabled={ai.loading || !input}
              onClick={() => {
                setInput("");
                setResult("");
              }}
            >
              <RotateCcw size={14} />
              Clear
            </button>
            {ai.loading ? (
              <button className="primary-button" onClick={ai.stop}>
                <Square size={15} />
                Stop
              </button>
            ) : (
              <button
                className="primary-button"
                disabled={!input.trim()}
                onClick={() => generate()}
              >
                <WandSparkles size={16} />
                {meeting ? "Summarize notes" : "Generate insights"}
                <ArrowRight size={16} />
              </button>
            )}
          </div>
          <div className="input-tip">
            <Lightbulb size={16} />
            <span>
              {meeting
                ? "Names and dates help AI identify owners and deadlines. Missing details are never filled in."
                : mode === "topic"
                  ? "Topic research uses AI knowledge, not a live web search. Verify current facts."
                  : "Your source stays the focus. Important claims still deserve a quick check."}
            </span>
          </div>
        </section>
        {result ? (
          <OutputEditor
            text={result}
            onChange={setResult}
            loading={ai.loading}
            onRefine={(instruction) => generate(instruction)}
            filename={`${meeting ? "meeting-summary" : "research-insights"}.md`}
          />
        ) : (
          <section className="panel empty-output">
            <div className="empty-output-icon">
              {meeting ? (
                <FileText size={30} strokeWidth={1.4} />
              ) : (
                <ScanSearch size={30} strokeWidth={1.4} />
              )}
            </div>
            <h2>A little clarity, coming right up.</h2>
            <p>
              {meeting
                ? "Your summary, key decisions, and action items will appear here."
                : "Your summary, insights, and three recommendations will appear here."}
            </p>
            <div className="empty-output-points">
              <span>
                <Check size={14} />
                Edit & refine
              </span>
              <span>
                <Check size={14} />
                Copy & export
              </span>
            </div>
          </section>
        )}
      </div>
      {ai.loading && (
        <div role="status" className="generation-status">
          <span className="loading-dot" />
          {ai.status}
        </div>
      )}
      {!ai.loading && ai.status && (
        <div role="status" className="generation-status">
          {ai.status}
        </div>
      )}
      {ai.error && (
        <div className="error-message" role="alert">
          {ai.error}
        </div>
      )}
    </div>
  );
}
