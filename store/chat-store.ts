import { create } from "zustand";
import { ChatError, type ChatErrorCode, type ChatMessage } from "@/lib/chat";
import { streamChat } from "@/services/chat-client";

export type Message = ChatMessage & { id: string };

// "waiting" is the gap between sending a question and the first word of the answer.
export type ChatStatus = "idle" | "waiting" | "streaming" | "finished" | "stopped" | "error";

type ChatState = {
  messages: Message[];
  status: ChatStatus;
  error: ChatErrorCode | null;
  request: AbortController | null;
  addMessage: (message: ChatMessage) => void;
  appendChunk: (chunk: string) => void;
  sendMessage: (content: string) => Promise<void>;
  stop: () => void;
  regenerate: () => Promise<void>;
};

export const useChatStore = create<ChatState>()((set, get) => {
  async function requestAnswer() {
    const request = new AbortController();
    set({ request, status: "waiting", error: null });

    // Text can still turn up just after someone presses stop. By then this is no longer the
    // current request, so we know to ignore it.
    const isCurrent = () => get().request === request;

    try {
      const history = get().messages.map(({ role, content }) => ({ role, content }));
      for await (const chunk of streamChat(history, request.signal)) {
        if (!isCurrent()) return;
        get().appendChunk(chunk);
      }
      if (isCurrent()) set({ request: null, status: "finished" });
    } catch (error) {
      if (!isCurrent()) return;
      const code = error instanceof ChatError ? error.code : "unavailable";
      set({ request: null, status: "error", error: code });
    }
  }

  return {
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
      const question = content.trim();
      if (get().request || !question) return;

      get().addMessage({ role: "user", content: question });
      await requestAnswer();
    },

    stop: () => {
      const { request } = get();
      if (!request) return;

      request.abort();
      set({ request: null, status: "stopped" });
    },

    // Also what Retry uses. Both mean "drop the last answer, if there is one, and ask again".
    regenerate: async () => {
      const { messages, request } = get();
      if (request || messages.length === 0) return;

      if (messages.at(-1)?.role === "assistant") set({ messages: messages.slice(0, -1) });
      await requestAnswer();
    },
  };
});

// crypto.randomUUID only exists on https and localhost, so it would break when you open the
// dev server on a phone over your home network.
let lastId = 0;
function createId() {
  lastId += 1;
  return `message-${lastId}`;
}
