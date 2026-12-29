"use client";

import { useEffect } from "react";
import { useChatStore } from "@/store/chat-store";
import { ChatInput } from "./chat-input";
import { EmptyState } from "./empty-state";
import { MessageList } from "./message-list";
import { StatusAnnouncer } from "./status-announcer";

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
    <div className="flex h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-2.5 px-4 py-3">
        <span
          aria-hidden="true"
          className="grid size-8 place-items-center rounded-lg bg-accent font-serif text-xl text-on-accent"
        >
          §
        </span>
        <h1 className="text-lg font-semibold tracking-tight">Streaming Chat</h1>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <StatusAnnouncer status={status} />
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
