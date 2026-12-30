/** @jest-environment node */
import { streamReply } from "@/lib/ai/chat-service";

const originalKey = process.env.GROQ_API_KEY;

beforeEach(() => {
  delete process.env.GROQ_API_KEY;
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  if (originalKey) process.env.GROQ_API_KEY = originalKey;
  jest.restoreAllMocks();
});

it("reports the assistant as unavailable, and never reaches the network, without a key", async () => {
  const fetchSpy = jest.spyOn(globalThis, "fetch").mockRejectedValue(new Error("No network"));

  const parts = [];
  for await (const part of streamReply(
    [{ role: "user", content: "Hello" }],
    new AbortController().signal,
  )) {
    parts.push(part);
  }

  expect(parts).toContainEqual({ type: "error", errorText: "unavailable" });
  expect(fetchSpy).not.toHaveBeenCalled();
});
