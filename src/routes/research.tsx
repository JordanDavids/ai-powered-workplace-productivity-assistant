import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { ToolPage } from "../components/tool-page";
import { pageHead } from "../lib/tool-contracts";
export const Route = createFileRoute("/research")({
  validateSearch: z.object({ mode: z.string().optional() }),
  head: () =>
    pageHead(
      "Research assistant",
      "Explore topics, articles, and website URLs for clear insights and three actionable recommendations.",
    ),
  component: Research,
});
function Research() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const mode = search.mode === "article" || search.mode === "url" ? search.mode : "topic";
  return (
    <ToolPage
      tool="research"
      mode={mode}
      onMode={(value) => navigate({ to: ".", search: { mode: value } })}
    />
  );
}
