import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import type { UIMessage } from "ai";
import {
  MessagesSquare,
  Plus,
  Download,
  ArrowUpRight,
  PenLine,
  ListTodo,
  Lightbulb,
  Copy,
  Check,
} from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "./ai-elements/conversation";
import { Message, MessageContent, MessageResponse, MessageAction } from "./ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "./ai-elements/prompt-input";
import { Shimmer } from "./ai-elements/shimmer";
import { useStreamingGeneration } from "../hooks/use-streaming-generation";
import { OutputEditor } from "./output-editor";
import { exportMarkdown } from "../lib/download";
import { BrandMark } from "./app-shell";
const storageSchema = z
  .array(
    z.object({
      id: z.string(),
      role: z.enum(["user", "assistant"]),
      parts: z.array(z.object({ type: z.literal("text"), text: z.string().max(60000) })),
    }),
  )
  .max(80);
const STORAGE_KEY = "workplace-conversation-v1";
function CopyMessage({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="flex items-center gap-2">
      <MessageAction
        label={copied ? "Copied message" : "Copy message"}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setError("");
            setTimeout(() => setCopied(false), 2000);
          } catch {
            setError("Select the message text to copy it.");
          }
        }}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </MessageAction>
      {error && (
        <span role="alert" className="text-xs text-muted-foreground">
          {error}
        </span>
      )}
    </div>
  );
}
const messageText = (message: UIMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
const prompts = [
  {
    icon: PenLine,
    title: "Find the right words",
    text: "Help me write a clear, friendly email asking a colleague for a project update.",
  },
  {
    icon: ListTodo,
    title: "Make a plan",
    text: "Help me plan a focused workday when I have several competing deadlines.",
  },
  {
    icon: Lightbulb,
    title: "Think it through",
    text: "How can I give constructive feedback to a teammate while keeping the conversation positive?",
  },
];
export function ChatPage() {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [pending, setPending] = useState(false);
  const ai = useStreamingGeneration();
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = storageSchema.safeParse(JSON.parse(saved));
        if (parsed.success) setMessages(parsed.data);
        else setStorageError("Saved chat couldn't be restored. You can start a new chat.");
      }
    } catch {
      setStorageError("Browser history isn't available. You can still chat in this session.");
    }
    setReady(true);
    textarea.current?.focus();
  }, []);
  useEffect(() => {
    if (!ready || ai.loading || pending) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      setStorageError("Chat couldn't be saved in this browser. Export it to keep a copy.");
    }
  }, [messages, ready, ai.loading, pending]);
  useEffect(() => {
    if (ready) textarea.current?.focus();
  }, [ready]);
  async function send(value: string) {
    if (!value.trim() || ai.loading || pending) return;
    if (messages.length >= 78) {
      setStorageError("This chat is getting long. Export it and start a new chat to continue.");
      return;
    }
    const user: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: value.trim() }],
    };
    const next = [...messages, user];
    const id = crypto.randomUUID();
    setMessages(next);
    setDraft("");
    setPending(true);
    textarea.current?.focus();
    const text = await ai.run(
      "/api/chat",
      {
        messages: next
          .filter((message) => messageText(message).trim())
          .map((message) => ({ role: message.role, content: messageText(message) })),
      },
      (text) => {
        setMessages([...next, { id, role: "assistant", parts: [{ type: "text", text }] }]);
      },
    );
    if (text === null) setDraft(value);
    setPending(false);
    textarea.current?.focus();
  }
  async function refine(id: string, instruction: string) {
    const message = messages.find((item) => item.id === id);
    if (!message || ai.loading) return;
    await ai.run(
      "/api/chat",
      {
        messages: [
          {
            role: "user",
            content: `Refine this workplace response. Do not invent facts.\nCurrent edited response:\n${messageText(message)}\nInstruction:\n${instruction}`,
          },
        ],
      },
      (text) =>
        setMessages((current) =>
          current.map((item) =>
            item.id === id ? { ...item, parts: [{ type: "text", text }] } : item,
          ),
        ),
    );
    textarea.current?.focus();
  }
  return (
    <div className="page chat-page">
      <div className="chat-page-title">
        <div>
          <div className="page-eyebrow">
            <span className="eyebrow-line" /> A SECOND PAIR OF HANDS
          </div>
          <h1>Workplace chat</h1>
          <p>A thinking partner for the little things. And the bigger ones.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="outline-button"
            disabled={ai.loading || pending || !messages.length}
            onClick={() =>
              exportMarkdown(
                messages
                  .map(
                    (message) =>
                      `## ${message.role === "user" ? "You" : "AI Workplace"}\n\n${messageText(message)}`,
                  )
                  .join("\n\n"),
                "workplace-conversation.md",
              )
            }
          >
            <Download size={15} />
            Export conversation
          </button>
          <button
            className="outline-button"
            disabled={ai.loading || pending || !ready}
            onClick={() => {
              setMessages([]);
              setDraft("");
              setStorageError("");
              textarea.current?.focus();
            }}
          >
            <Plus size={16} />
            New chat
          </button>
        </div>
      </div>
      <section className="panel chat-panel">
        <Conversation className="chat-conversation">
          <ConversationContent>
            {messages.length === 0 ? (
              <div className="chat-empty">
                <BrandMark />
                <h2>What can we make easier today?</h2>
                <p>
                  A message to polish, a plan to shape, or an idea to explore.
                  <br />
                  I'm here to help you move it forward.
                </p>
                <div className="starter-grid">
                  {prompts.map((prompt) => (
                    <button
                      key={prompt.title}
                      className="starter-card"
                      disabled={!ready || ai.loading || pending}
                      onClick={() => {
                        setDraft(prompt.text);
                        textarea.current?.focus();
                      }}
                    >
                      <prompt.icon size={21} />
                      <strong>{prompt.title}</strong>
                      <p>{prompt.text}</p>
                      <ArrowUpRight size={16} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <Message key={message.id} from={message.role}>
                  <MessageContent
                    className={
                      message.role === "user"
                        ? "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground"
                        : "w-full"
                    }
                  >
                    {message.role === "assistant" ? (
                      <div className="assistant-message">
                        <div className="assistant-identity">
                          <BrandMark small />
                          <strong>AI Workplace</strong>
                        </div>
                        <MessageResponse>{messageText(message)}</MessageResponse>
                        <OutputEditor
                          compact
                          text={messageText(message)}
                          loading={ai.loading}
                          onChange={(text) =>
                            setMessages((current) =>
                              current.map((item) =>
                                item.id === message.id
                                  ? { ...item, parts: [{ type: "text", text }] }
                                  : item,
                              ),
                            )
                          }
                          onRefine={(instruction) => refine(message.id, instruction)}
                          filename="workplace-answer.md"
                        />
                      </div>
                    ) : (
                      message.parts.map((part, index) =>
                        part.type === "text" ? (
                          <p key={index} className="whitespace-pre-wrap">
                            {part.text}
                          </p>
                        ) : null,
                      )
                    )}
                  </MessageContent>
                  {message.role === "user" && (
                    <div className="self-end">
                      <CopyMessage text={messageText(message)} />
                    </div>
                  )}
                </Message>
              ))
            )}
            {ai.loading && (
              <div role="status" className="chat-thinking">
                <Shimmer>{ai.status || "Thinking it through…"}</Shimmer>
              </div>
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        <div className="chat-composer">
          <PromptInput
            onSubmit={({ text }) => {
              void send(text);
            }}
          >
            <PromptInputTextarea
              ref={textarea}
              aria-label="Your message"
              placeholder="Ask a question, share an idea, or bring a little context…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={60000}
              autoFocus
              disabled={!ready}
            />
            <PromptInputFooter className="justify-between">
              <span className="composer-hint">A little context goes a long way.</span>
              <PromptInputSubmit
                status={ai.loading ? "streaming" : "ready"}
                onStop={ai.stop}
                disabled={!ready || (!ai.loading && (pending || !draft.trim()))}
              />
            </PromptInputFooter>
          </PromptInput>
          <div className="chat-storage-note">
            One conversation, saved only in this browser. New chat clears it.
          </div>
        </div>
      </section>
      {ai.error && (
        <p className="error-message" role="alert">
          {ai.error}
        </p>
      )}
      {storageError && (
        <p className="error-message" role="alert">
          {storageError}
        </p>
      )}
    </div>
  );
}
