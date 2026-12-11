import { createFileRoute } from "@tanstack/react-router";
import { handleAI } from "../../lib/ai.server";
export const Route = createFileRoute("/api/chat")({
  server: { handlers: { POST: ({ request }) => handleAI(request, "chat") } },
});
