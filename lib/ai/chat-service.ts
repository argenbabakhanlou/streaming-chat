import "server-only";
import { APICallError, StreamProviderError, streamText, toUIMessageStream } from "ai";
import type { ChatErrorCode, ChatMessage } from "@/lib/chat";
import { model } from "./provider";
import { SYSTEM_PROMPT } from "./system-prompt";

const MAX_HISTORY_CHARACTERS = 12_000;
const MAX_OUTPUT_TOKENS = 1500;

export function streamReply(messages: ChatMessage[], abortSignal: AbortSignal) {
  const result = streamText({
    model,
    instructions: SYSTEM_PROMPT,
    messages: keepRecentMessages(messages),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    // Thinking uses up the same token allowance as the answer, and clauses don't need much of it.
    reasoning: "low",
    // Every retry eats into a small daily limit, so leave that choice to the person asking.
    maxRetries: 0,
    abortSignal,
    onError: ({ error }) => logError(error),
  });

  return toUIMessageStream({
    stream: result.stream,
    sendReasoning: false,
    // Whatever we return here reaches the browser, so send our own code and not the raw error.
    onError: toErrorCode,
  });
}

// Works back from the newest message, so a long chat forgets its start instead of failing.
function keepRecentMessages(messages: ChatMessage[]) {
  let characters = 0;
  const firstTooOld = messages.findLastIndex((message) => {
    characters += message.content.length;
    return characters > MAX_HISTORY_CHARACTERS;
  });

  return messages.slice(firstTooOld + 1);
}

function toErrorCode(error: unknown): ChatErrorCode {
  const isProviderError = APICallError.isInstance(error) || StreamProviderError.isInstance(error);
  return isProviderError && error.statusCode === 429 ? "rate_limited" : "unavailable";
}

// The full error object includes the user's messages, which have no business being in our logs.
function logError(error: unknown) {
  console.error("AI request failed:", error instanceof Error ? error.message : "Unknown error");
}
