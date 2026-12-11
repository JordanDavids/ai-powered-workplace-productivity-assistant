import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FileText,
  ScanSearch,
  MessagesSquare,
  Check,
  Clock3,
  MousePointer2,
  PencilLine,
  Lightbulb,
  ArrowUpRight,
  Layers3,
} from "lucide-react";
import { pageHead } from "../lib/tool-contracts";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Overview",
      "Make room for meaningful work with AI meeting summaries, research insights, and workplace chat.",
    ),
  component: Index,
});
const tools = [
  {
    to: "/meetings",
    title: "Meeting notes",
    subtitle: "FROM CONVERSATION TO CLARITY",
    description:
      "Turn a wall of meeting notes into clear summaries, key decisions, and next steps.",
    icon: FileText,
    tone: "lavender",
    checks: ["Structured summaries", "Action items & owners", "Decisions & deadlines"],
    action: "Summarize a meeting",
  },
  {
    to: "/research",
    title: "Research assistant",
    subtitle: "LESS SEARCHING. MORE UNDERSTANDING.",
    description:
      "Go from information overload to focused insights and recommendations you can act on.",
    icon: ScanSearch,
    tone: "mint",
    checks: ["Topics, articles & URLs", "Key insights at a glance", "3 actionable recommendations"],
    action: "Explore a topic",
  },
  {
    to: "/chat",
    title: "Workplace chat",
    subtitle: "A SECOND PAIR OF HANDS",
    description: "Think through an idea, polish a message, or find a better way forward. Just ask.",
    icon: MessagesSquare,
    tone: "peach",
    checks: ["Work-focused answers", "Context-aware conversation", "History saved in your browser"],
    action: "Start a conversation",
  },
] as const;
function Index() {
  return (
    <div className="page dashboard-page">
      <div className="page-eyebrow">
        <span className="eyebrow-line" /> YOUR WORKDAY, SIMPLIFIED
      </div>
      <section className="welcome-section">
        <div>
          <h1>
            More clarity.
            <br />
            Less busywork<span className="text-primary">.</span>
          </h1>
          <p>
            A little AI assistance for the things that fill your day.
            <br className="hidden sm:block" /> Choose a tool below and get back to what matters.
          </p>
          <div className="welcome-meta">
            <span>
              <Check size={14} /> No sign-up needed
            </span>
            <span>
              <Layers3 size={14} /> Three tools. One workspace.
            </span>
          </div>
        </div>
        <div className="clarity-illustration" aria-hidden="true">
          <div className="illustration-grid" />
          <div className="floating-note back-note">
            <span className="mini-label">THE BUSYWORK</span>
            <div className="note-line long" />
            <div className="note-line" />
            <div className="note-line long" />
            <div className="note-line short" />
            <div className="note-line" />
          </div>
          <div className="floating-note front-note">
            <div className="note-heading">
              <span className="mini-icon">
                <Check size={16} />
              </span>{" "}
              A clear next step
            </div>
            <div className="note-line long" />
            <div className="note-line" />
            <div className="mini-task">
              <span>
                <Check size={10} />
              </span>{" "}
              Align on what matters
            </div>
            <div className="mini-task">
              <span>
                <Check size={10} />
              </span>{" "}
              Move work forward
            </div>
            <div className="note-bottom">
              A LITTLE HELP GOES A LONG WAY <ArrowUpRight size={13} />
            </div>
          </div>
          <span className="floating-pill">
            <Check size={13} /> That's more like it.
          </span>
        </div>
      </section>
      <section className="tools-section">
        <div className="section-heading">
          <div>
            <h2>Your productivity toolkit</h2>
            <p>Small assists. A big difference in your day.</p>
          </div>
          <span className="section-caption">BUILT FOR THE WAY YOU WORK</span>
        </div>
        <div className="tool-grid">
          {tools.map((tool) => (
            <Link to={tool.to} key={tool.to} className={`tool-card ${tool.tone}`}>
              <div className="tool-card-top">
                <span className="tool-icon">
                  <tool.icon size={24} strokeWidth={1.7} />
                </span>
                <ArrowUpRight size={19} className="tool-card-arrow" />
              </div>
              <div className="tool-subtitle">{tool.subtitle}</div>
              <h3>{tool.title}</h3>
              <p>{tool.description}</p>
              <ul>
                {tool.checks.map((item) => (
                  <li key={item}>
                    <Check size={14} />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="tool-card-action">
                {tool.action}
                <ArrowRight size={17} />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="getting-started panel">
        <div className="getting-started-heading">
          <span className="small-icon">
            <MousePointer2 size={20} />
          </span>
          <div>
            <h2>From input to insight, in a few clicks.</h2>
            <p>You bring the context. We'll help with the first draft.</p>
          </div>
        </div>
        <div className="steps-grid">
          {[
            { title: "Choose your tool", desc: "A meeting, a topic, or a question." },
            { title: "Add your context", desc: "The more you share, the better the help." },
            { title: "Make it yours", desc: "Edit, refine, copy, or export your result." },
          ].map((step, i) => (
            <div className="step" key={step.title}>
              <span className="step-number">0{i + 1}</span>
              <div>
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="dashboard-tip">
        <Lightbulb size={18} />
        <p>
          <strong>A helpful tip</strong> Give your AI a little context — who it's for, what you
          need, and how you'd like it to sound.
        </p>
        <span>
          <Clock3 size={14} /> A minute of context saves a lot of time.
        </span>
      </div>
      <div className="dashboard-bottom">
        <PencilLine size={14} />
        <span>Made to support your thinking. Not replace it.</span>
      </div>
    </div>
  );
}
