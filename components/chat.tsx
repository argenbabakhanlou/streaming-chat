"use client";

import { useEffect } from "react";
import { useChatStore } from "@/store/chat-store";
import { ChatInput } from "./chat-input";
import { EmptyState } from "./empty-state";
import { MessageList } from "./message-list";

export function Chat() {
  const { messages, status, error, sendMessage, stop, regenerate } = useChatStore();
  const isBusy = status === "waiting" || status === "streaming";

  // Listens on the whole window so Esc works wherever the focus happens to be.
  useEffect(() => {
    if (!isBusy) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.isComposing) stop();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBusy, stop]);

  return (
    // dvh rather than vh, so the input isn't hidden behind the address bar on phones.
    <div className="mx-auto flex h-dvh w-full max-w-3xl flex-col">
      <header className="px-4 py-3">
        <h1 className="text-lg font-semibold">Streaming Chat</h1>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        {messages.length === 0 ? (
          <EmptyState onPick={sendMessage} />
        ) : (
          <MessageList
            messages={messages}
            status={status}
            error={error}
            onRegenerate={regenerate}
          />
        )}
        <ChatInput onSend={sendMessage} onStop={stop} isBusy={isBusy} />
      </main>
    </div>
  );
}
