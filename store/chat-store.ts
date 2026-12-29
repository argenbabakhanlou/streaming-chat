import { create } from "zustand";
import { ChatError, type ChatErrorCode, type ChatMessage } from "@/lib/chat";
import { streamChat } from "@/services/chat-client";

export type Message = ChatMessage & { id: string };

// "waiting" is the gap between sending a question and the first word of the answer.
export type ChatStatus = "idle" | "waiting" | "streaming" | "error";

type ChatState = {
  messages: Message[];
  status: ChatStatus;
  error: ChatErrorCode | null;
  request: AbortController | null;
  addMessage: (message: ChatMessage) => void;
  appendChunk: (chunk: string) => void;
  sendMessage: (content: string) => Promise<void>;
};

export const useChatStore = create<ChatState>()((set, get) => ({
  messages: [],
  status: "idle",
  error: null,
  request: null,

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, { ...message, id: createId() }] })),

  // The first chunk starts the assistant's message and the rest are added to the end of it.
  appendChunk: (chunk) => {
    const { messages, addMessage } = get();
    const last = messages.at(-1);

    if (last?.role === "assistant") {
      set({ messages: [...messages.slice(0, -1), { ...last, content: last.content + chunk }] });
    } else {
      addMessage({ role: "assistant", content: chunk });
    }
    set({ status: "streaming" });
  },

  sendMessage: async (content) => {
    const { request: current, addMessage, appendChunk } = get();
    const question = content.trim();
    if (current || !question) return;

    addMessage({ role: "user", content: question });
    const request = new AbortController();
    set({ request, status: "waiting", error: null });

    try {
      const history = get().messages.map(({ role, content }) => ({ role, content }));
      for await (const chunk of streamChat(history, request.signal)) {
        appendChunk(chunk);
      }
      set({ request: null, status: "idle" });
    } catch (error) {
      const code = error instanceof ChatError ? error.code : "unavailable";
      set({ request: null, status: "error", error: code });
    }
  },
}));

// crypto.randomUUID only exists on https and localhost, so it would break when you open the
// dev server on a phone over your home network.
let lastId = 0;
function createId() {
  lastId += 1;
  return `message-${lastId}`;
}
