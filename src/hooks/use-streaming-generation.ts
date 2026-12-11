import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
const eventSchema = z.object({
  delta: z.string().optional(),
  status: z.string().optional(),
  done: z.boolean().optional(),
  error: z.string().optional(),
});
export function useStreamingGeneration() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const active = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const stop = useCallback(() => {
    active.current?.abort();
    active.current = null;
    setLoading(false);
    setStatus("Stopped. Your partial result is preserved.");
  }, []);
  const run = useCallback(
    async (
      endpoint: "/api/generate" | "/api/chat",
      payload: object,
      onText: (text: string) => void,
    ) => {
      if (active.current) return null;
      const controller = new AbortController();
      active.current = controller;
      setLoading(true);
      setError("");
      setStatus("Getting started…");
      let text = "";
      let completed = false;
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json", "x-workplace-client": "1" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!response.ok || !response.body)
          throw new Error("Couldn't connect to AI. Your input is preserved.");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        const consume = (line: string) => {
          if (!line.trim()) return;
          const event = eventSchema.parse(JSON.parse(line));
          if (event.error) throw new Error(event.error);
          if (event.status && mounted.current) setStatus(event.status);
          if (event.delta) {
            text += event.delta;
            if (mounted.current) onText(text);
          }
          if (event.done) completed = true;
        };
        while (true) {
          const part = await reader.read();
          if (part.done) break;
          buffer += decoder.decode(part.value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          lines.forEach(consume);
        }
        buffer += decoder.decode();
        consume(buffer);
        if (!completed)
          throw new Error(
            "The connection ended before AI finished. Your input and partial result are preserved.",
          );
        if (mounted.current) setStatus("Ready to make it yours.");
        return text;
      } catch (e) {
        if (!controller.signal.aborted && mounted.current)
          setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
        return null;
      } finally {
        if (active.current === controller) {
          active.current = null;
          if (mounted.current) setLoading(false);
        }
      }
    },
    [],
  );
  return { run, stop, loading, error, status };
}
