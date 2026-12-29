"use client";

import { useChatStore } from "@/store/chat-store";
import { ChatInput } from "./chat-input";
import { MessageList } from "./message-list";

export function Chat() {
  const messages = useChatStore((state) => state.messages);
  const status = useChatStore((state) => state.status);
  const sendMessage = useChatStore((state) => state.sendMessage);

  return (
    // dvh rather than vh, so the input isn't hidden behind the address bar on phones.
    <div className="mx-auto flex h-dvh w-full max-w-3xl flex-col">
      <header className="px-4 py-3">
        <h1 className="text-lg font-semibold">Streaming Chat</h1>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <MessageList messages={messages} status={status} />
        <ChatInput onSend={sendMessage} isBusy={status === "waiting" || status === "streaming"} />
      </main>
    </div>
  );
}
