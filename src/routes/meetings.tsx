import { createFileRoute } from "@tanstack/react-router";
import { ToolPage } from "../components/tool-page";
import { pageHead } from "../lib/tool-contracts";
export const Route = createFileRoute("/meetings")({
  head: () =>
    pageHead(
      "Meeting notes",
      "Turn meeting notes into clear summaries, key decisions, and action items.",
    ),
  component: Meetings,
});
function Meetings() {
  return <ToolPage tool="meetings" />;
}
