import { createFileRoute } from "@tanstack/react-router";
import { ChatPage } from "../components/chat-page";
import { pageHead } from "../lib/tool-contracts";
export const Route = createFileRoute("/chat")({
  head: () =>
    pageHead(
      "Workplace chat",
      "A concise, professional AI assistant for your workday, with browser-saved conversation history.",
    ),
  component: ChatPage,
});
