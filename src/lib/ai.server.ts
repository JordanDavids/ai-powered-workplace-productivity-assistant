import { streamResponse, GatewayError, type ResponsesInputItem } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import {
  generationSchema,
  chatSchema,
  buildToolPrompt,
  publicWebsite,
  isPublicAddress,
} from "./tool-contracts";

function friendlyError(error: unknown) {
  if (error instanceof GatewayError) {
    console.error("AI request failed", {
      code: error.code,
      ids: error.ids,
      outcome: error.outcome,
    });
    if (error.code === "payment_required")
      return "AI credits are exhausted. The app owner needs to add credits before you try again.";
    if (error.code === "rate_limited")
      return "AI is busy right now. Please wait a little before trying again.";
    if (error.code === "configuration_error" || error.code === "authentication_error")
      return "The AI connection needs attention. Your input is safe; the app owner needs to reconnect Lovable AI.";
    if (error.code === "permission_denied")
      return "Your workspace does not currently allow this AI request. The app owner needs to check AI access settings.";
    return "The AI request could not finish. It may have already started; your input and any partial result are preserved.";
  }
  if (error instanceof z.ZodError)
    return "Check your input. Add content and keep it under 60,000 characters (up to 80 chat messages).";
  console.error("App generation failed", error);
  return error instanceof Error && error.message.startsWith("Website:")
    ? error.message
    : "We couldn't complete this request. Your input is preserved; please try again.";
}

async function websiteText(value: string) {
  let url: URL;
  try {
    url = publicWebsite(value);
  } catch {
    throw new Error("Website: use a public HTTPS website URL, or paste the article instead.");
  }
  for (let redirects = 0; redirects < 4; redirects++) {
    const dns = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(url.hostname)}&type=A`,
      { headers: { accept: "application/dns-json" } },
    );
    const records = z
      .object({ Answer: z.array(z.object({ type: z.number(), data: z.string() })).optional() })
      .parse(await dns.json());
    const addresses = records.Answer?.filter((record) => record.type === 1) ?? [];
    if (!addresses.length || addresses.some((record) => !isPublicAddress(record.data)))
      throw new Error("Website: this address cannot be read safely. Paste the article instead.");
    const response = await fetch(url, {
      redirect: "manual",
      headers: { accept: "text/html,text/plain" },
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location) break;
      try {
        url = publicWebsite(new URL(location, url).href);
      } catch {
        break;
      }
      continue;
    }
    if (!response.ok || !/text\/(html|plain)/i.test(response.headers.get("content-type") ?? "")) {
      await response.body?.cancel();
      break;
    }
    const reader = response.body?.getReader();
    if (!reader) break;
    const decoder = new TextDecoder();
    let html = "";
    let bytes = 0;
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.byteLength;
      if (bytes > 1000000) {
        await reader.cancel();
        throw new Error("Website: this page is too large. Paste the relevant article instead.");
      }
      html += decoder.decode(part.value, { stream: true });
    }
    html += decoder.decode();
    const text = html
      .replace(/<(script|style|nav|footer|header)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length < 100) break;
    return `Source URL: ${url.href}\nPage text${text.length > 50000 ? " (truncated)" : ""}:\n${text.slice(0, 50000)}`;
  }
  throw new Error(
    "Website: we couldn't read this page. It may require sign-in or block automated reading. Paste its text instead.",
  );
}

export async function handleAI(request: Request, kind: "generate" | "chat") {
  // Only this app's same-origin interface may initiate requests; no arbitrary model proxy.
  const origin = request.headers.get("origin");
  if (
    !origin ||
    origin !== new URL(request.url).origin ||
    request.headers.get("x-workplace-client") !== "1"
  )
    return Response.json(
      { error: "Open this tool in the app to generate content." },
      { status: 403 },
    );
  if (Number(request.headers.get("content-length") ?? 0) > 600000)
    return Response.json({ error: "Input is too large." }, { status: 413 });
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let connected = true;
      const send = (event: object) => {
        if (connected) {
          try {
            controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
          } catch {
            connected = false;
          }
        }
      };
      try {
        const raw = await request.text();
        if (raw.length > 600000) throw new Error("Input too large");
        const data: unknown = JSON.parse(raw);
        let instructions: string;
        let input: string | ResponsesInputItem[];
        if (kind === "chat") {
          const parsed = chatSchema.parse(data);
          if (parsed.messages.reduce((sum, message) => sum + message.content.length, 0) > 120000)
            throw new z.ZodError([]);
          instructions =
            "You are AI Workplace, a helpful professional workplace assistant. Give concise, specific, actionable answers in Markdown. Be honest about uncertainty. Do not invent facts or claim to browse the web. Help with communication, planning, productivity, and teamwork.";
          input = parsed.messages.map((message) => ({
            role: message.role,
            content: message.content,
          }));
        } else {
          const parsed = generationSchema.parse(data);
          instructions = buildToolPrompt(parsed.tool, parsed.refine);
          let source = parsed.input;
          if (parsed.tool === "research" && parsed.mode === "url" && !parsed.refine) {
            send({ status: "Reading your source…" });
            try {
              source = await websiteText(parsed.input);
            } catch (error) {
              if (error instanceof Error && error.message.startsWith("Website:")) throw error;
              console.error("Website reading unavailable", error);
              throw new Error(
                "Website: this page couldn't be read safely right now. Paste the article text instead.",
              );
            }
          }
          input = `Input mode: ${parsed.mode}\nSource content:\n${source}${parsed.refine ? `\nCurrent edited result:\n${parsed.current ?? ""}\nRefinement instruction:\n${parsed.refine}` : ""}`;
        }
        send({ status: "Thinking it through…" });
        const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions, input });
        let completed = false;
        let refusal = false;
        for await (const event of stream) {
          if (event.type === "response.output_text.delta") send({ delta: event.delta });
          if (event.type === "response.refusal.delta") {
            refusal = true;
            send({ delta: event.delta });
          }
          if (event.type === "response.completed") completed = true;
          if (event.type === "response.incomplete") throw new Error("Generation did not complete");
        }
        if (!completed && !refusal) throw new Error("Generation ended unexpectedly");
        send({ done: true });
      } catch (error) {
        send({ error: friendlyError(error) });
      } finally {
        try {
          controller.close();
        } catch {
          /* The visitor explicitly stopped. */
        }
      }
    },
    // Disconnecting the interface never automatically replays or cancels billed inference.
  });
  return new Response(body, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
