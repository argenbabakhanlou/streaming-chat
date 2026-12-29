// Shared by the browser and the server, so nothing secret or provider-specific belongs here.

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ChatErrorCode = "invalid_request" | "rate_limited" | "unavailable";

export class ChatError extends Error {
  constructor(readonly code: ChatErrorCode) {
    super(code);
    this.name = "ChatError";
  }
}

export const MAX_MESSAGE_LENGTH = 4000;
