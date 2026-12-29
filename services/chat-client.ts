import { parseJsonEventStream, uiMessageChunkSchema } from "ai";
import { ChatError, type ChatErrorCode, type ChatMessage } from "@/lib/chat";

/** Sends the conversation to our API and hands back the reply a piece at a time. */
export async function* streamChat(
  messages: ChatMessage[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });

  // Our own API reports limits inside the stream. A plain 429 is Vercel's firewall slowing
  // someone down before they reach us.
  if (response.status === 429) throw new ChatError("rate_limited");
  if (!response.ok || !response.body) {
    throw new ChatError(response.status === 400 ? "invalid_request" : "unavailable");
  }

  // Reading by hand because older versions of Safari can't loop over a stream with `for await`.
  const reader = parseJsonEventStream({
    stream: response.body,
    schema: uiMessageChunkSchema,
  }).getReader();

  let hasText = false;

  while (true) {
    const { done, value: event } = await reader.read();

    // A complete reply always ends with a "finish" event, so getting here means we were cut off.
    if (done || !event.success) throw new ChatError("unavailable");

    if (event.value.type === "text-delta") {
      hasText = true;
      yield event.value.delta;
    }
    if (event.value.type === "error") throw new ChatError(toErrorCode(event.value.errorText));
    if (event.value.type === "finish") {
      // The AI can spend its whole allowance thinking and never get round to answering.
      if (!hasText) throw new ChatError("unavailable");
      return;
    }
  }
}

function toErrorCode(errorText: string): ChatErrorCode {
  return errorText === "rate_limited" ? "rate_limited" : "unavailable";
}
