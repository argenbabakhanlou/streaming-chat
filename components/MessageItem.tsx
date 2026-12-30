import { memo } from "react";
import type { ChatMessage } from "@/lib/chat";
import { Markdown } from "./Markdown";

// Memoised because every new chunk re-renders the list, and only the last message has changed.
export const MessageItem = memo(function MessageItem({ role, content }: ChatMessage) {
  if (role === "user") {
    return (
      <li className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-bubble px-4 py-2.5 wrap-anywhere whitespace-pre-wrap">
        <span className="sr-only">You said: </span>
        {content}
      </li>
    );
  }

  // The minimum height holds a few lines open, so the first words have somewhere to land.
  return (
    <li className="min-h-24 wrap-anywhere">
      <span className="sr-only">Assistant said: </span>
      {content ? (
        <Markdown>{content}</Markdown>
      ) : (
        <p className="leading-7 text-muted motion-safe:animate-pulse">Thinking…</p>
      )}
    </li>
  );
});
