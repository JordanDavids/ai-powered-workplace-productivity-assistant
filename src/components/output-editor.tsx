import { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Download, Check, Pencil, Eye, ArrowUpRight, WandSparkles } from "lucide-react";
import { exportMarkdown } from "../lib/download";
export function OutputEditor({
  text,
  onChange,
  loading = false,
  onRefine,
  filename = "workplace-output.md",
  compact = false,
}: {
  text: string;
  onChange: (text: string) => void;
  loading?: boolean;
  onRefine: (instruction: string) => void;
  filename?: string;
  compact?: boolean;
}) {
  const [edit, setEdit] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [refine, setRefine] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setCopyError("");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError("Copy isn't available here. Select the text in Edit view instead.");
    }
  }
  return (
    <section className={compact ? "output-compact" : "panel output-panel"} aria-label="AI result">
      <div className="output-toolbar">
        <div className="flex items-center gap-2">
          <span className="result-dot" />
          <strong>{compact ? "Your answer" : "Your result"}</strong>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button disabled={loading} className="text-button" onClick={() => setEdit(!edit)}>
            {edit ? <Eye size={15} /> : <Pencil size={15} />}
            {edit ? "Preview" : "Edit"}
          </button>
          <button className="text-button" onClick={copy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button className="text-button" onClick={() => exportMarkdown(text, filename)}>
            <Download size={15} />
            Export
          </button>
        </div>
      </div>
      {copyError && (
        <p role="alert" className="error-message">
          {copyError}
        </p>
      )}
      {edit ? (
        <textarea
          className="output-textarea"
          aria-label="Edit generated content"
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div className="markdown-content">
          <Markdown remarkPlugins={[remarkGfm]}>{text}</Markdown>
        </div>
      )}
      <form
        className="refine-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (refine.trim() && !loading) onRefine(refine.trim());
        }}
      >
        <WandSparkles size={16} className="text-primary shrink-0" />
        <input
          aria-label="Refinement instruction"
          placeholder="Make it shorter, change the tone, add detail…"
          value={refine}
          onChange={(e) => setRefine(e.target.value)}
          maxLength={2000}
        />
        <button
          title="Refine result"
          aria-label="Refine result"
          className="icon-button"
          disabled={loading || !refine.trim()}
        >
          <ArrowUpRight size={19} />
        </button>
      </form>
    </section>
  );
}
