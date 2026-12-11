import { describe, expect, it } from "vitest";
import {
  buildToolPrompt,
  generationSchema,
  publicWebsite,
  isPublicAddress,
} from "../lib/tool-contracts";
describe("workplace tool rules", () => {
  it("requires meeting notes before summarizing", () => {
    expect(generationSchema.safeParse({ tool: "meetings", input: "  " }).success).toBe(false);
  });
  it("requires exactly three research recommendations, including refinements", () => {
    expect(buildToolPrompt("research")).toContain("exactly 3 numbered actionable recommendations");
    expect(buildToolPrompt("research", "shorten")).toContain(
      "exactly 3 numbered actionable recommendations",
    );
  });
  it("never invents missing owners or deadlines", () => {
    expect(buildToolPrompt("meetings")).toContain(
      '"Not specified" for missing owners and deadlines',
    );
  });
  it.each([
    "http://example.com",
    "https://localhost",
    "https://127.0.0.1",
    "https://10.0.0.1",
    "https://[::1]",
    "https://user:pass@example.com",
    "https://example.internal",
    "https://example.com:8000",
  ])("rejects unsafe source %s", (value) => {
    expect(() => publicWebsite(value)).toThrow();
  });
  it("accepts public HTTPS sources", () => {
    expect(publicWebsite("https://example.com/article").hostname).toBe("example.com");
  });
  it.each([
    "127.0.0.1",
    "10.1.1.1",
    "192.168.1.1",
    "172.16.1.1",
    "169.254.1.1",
    "0.0.0.0",
    "100.64.0.1",
    "::1",
  ])("rejects private DNS address %s", (ip) => {
    expect(isPublicAddress(ip)).toBe(false);
  });
  it("allows public DNS addresses", () => {
    expect(isPublicAddress("93.184.216.34")).toBe(true);
  });
});
