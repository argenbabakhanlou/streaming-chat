/** @jest-environment node */
import { ChatError } from "@/lib/chat";
import { streamChat } from "@/services/chat-client";

const mockFetch = jest.spyOn(globalThis, "fetch");

function respondWith(...events: object[]) {
  const body = events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("");
  mockFetch.mockResolvedValue(new Response(body));
}

async function collect() {
  const chunks: string[] = [];
  let error: unknown;
  try {
    const messages = [{ role: "user" as const, content: "Hi" }];
    for await (const chunk of streamChat(messages, new AbortController().signal)) {
      chunks.push(chunk);
    }
  } catch (caught) {
    error = caught;
  }
  return { chunks, error };
}

const text = (delta: string) => ({ type: "text-delta", id: "1", delta });

afterAll(() => mockFetch.mockRestore());

describe("streamChat", () => {
  it("yields the text as it arrives", async () => {
    respondWith({ type: "start" }, text("Hel"), text("lo"), { type: "finish" });

    expect(await collect()).toEqual({ chunks: ["Hel", "lo"], error: undefined });
  });

  it("passes on the reason when the server reports an error", async () => {
    respondWith(text("Hel"), { type: "error", errorText: "rate_limited" });

    expect(await collect()).toEqual({ chunks: ["Hel"], error: new ChatError("rate_limited") });
  });

  it("treats an answer with no text in it as a failure", async () => {
    respondWith({ type: "start" }, { type: "finish" });

    expect(await collect()).toEqual({ chunks: [], error: new ChatError("unavailable") });
  });

  it("treats a stream that stops early as a failure", async () => {
    respondWith(text("Hel"));

    expect(await collect()).toEqual({ chunks: ["Hel"], error: new ChatError("unavailable") });
  });

  it("recognises when the firewall is limiting someone", async () => {
    mockFetch.mockResolvedValue(new Response("Too many requests", { status: 429 }));

    expect(await collect()).toEqual({ chunks: [], error: new ChatError("rate_limited") });
  });

  it("fails when the server turns the request down", async () => {
    mockFetch.mockResolvedValue(Response.json({ error: "invalid_request" }, { status: 400 }));

    expect(await collect()).toEqual({ chunks: [], error: new ChatError("invalid_request") });
  });
});
