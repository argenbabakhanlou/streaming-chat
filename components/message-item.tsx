import { memo } from "react";
import type { ChatMessage } from "@/lib/chat";

// Memoised because every new chunk re-renders the list, and only the last message has changed.
export const MessageItem = memo(function MessageItem({ role, content }: ChatMessage) {
  const isUser = role === "user";

  return (
    <li className={isUser ? "max-w-[85%] self-end" : "w-full"}>
      <span className="sr-only">{isUser ? "You said:" : "Assistant said:"}</span>
      <div
        className={`wrap-anywhere whitespace-pre-wrap ${
          isUser ? "rounded-2xl bg-foreground/10 px-4 py-2" : ""
        }`}
      >
        {content}
      </div>
    </li>
  );
});
