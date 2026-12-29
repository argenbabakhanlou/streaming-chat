import { memo } from "react";
import type { ChatMessage } from "@/lib/chat";
import { Markdown } from "./markdown";

// Memoised because every new chunk re-renders the list, and only the last message has changed.
export const MessageItem = memo(function MessageItem({ role, content }: ChatMessage) {
  if (role === "user") {
    return (
      <li className="max-w-[85%] self-end rounded-2xl bg-foreground/10 px-4 py-2 wrap-anywhere whitespace-pre-wrap">
        <span className="sr-only">You said: </span>
        {content}
      </li>
    );
  }

  return (
    <li className="wrap-anywhere">
      <span className="sr-only">Assistant said: </span>
      <Markdown>{content}</Markdown>
    </li>
  );
});
