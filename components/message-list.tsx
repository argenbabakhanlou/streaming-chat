import { useLayoutEffect } from "react";
import { useAutoScroll } from "@/hooks/use-auto-scroll";
import type { ChatErrorCode } from "@/lib/chat";
import type { ChatStatus, Message } from "@/store/chat-store";
import { ErrorMessage } from "./error-message";
import { MessageItem } from "./message-item";

type MessageListProps = {
  messages: Message[];
  status: ChatStatus;
  error: ChatErrorCode | null;
  onRegenerate: () => void;
};

export function MessageList({ messages, status, error, onRegenerate }: MessageListProps) {
  const { scrollerRef, contentRef, handleScroll, scrollToBottom, hasNewMessages } = useAutoScroll(
    messages,
    status,
  );

  // Picking an example removes the button that had focus, so carry on from the conversation.
  useLayoutEffect(() => {
    if (document.activeElement === document.body) scrollerRef.current?.focus();
  }, [scrollerRef]);

  // These buttons also vanish once pressed. The text box would be the obvious place to put the
  // focus, but on a phone that opens the keyboard over the answer.
  function handleRegenerate() {
    scrollerRef.current?.focus();
    onRegenerate();
  }

  function handleShowNew() {
    scrollerRef.current?.focus();
    scrollToBottom();
  }

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        role="region"
        aria-label="Conversation"
        // Lets people scroll with the arrow keys. The gutter on both sides keeps the text lined up
        // with the header and text box, whether or not there is a scrollbar.
        tabIndex={0}
        className="h-full [scrollbar-gutter:stable_both-edges] overflow-y-auto -outline-offset-2"
      >
        <div ref={contentRef} className="mx-auto w-full max-w-3xl px-4 py-6">
          <ul className="flex flex-col gap-6">
            {messages.map((message) => (
              <MessageItem key={message.id} role={message.role} content={message.content} />
            ))}
            {status === "waiting" && <MessageItem role="assistant" content="" />}
          </ul>
          {/* Always takes up room, so nothing jumps when the button comes and goes. */}
          <div className="mt-4 min-h-11">
            {(status === "finished" || status === "stopped") && (
              <button
                type="button"
                onClick={handleRegenerate}
                className="h-11 rounded-lg border border-border bg-surface px-4 text-sm font-medium hover:border-accent"
              >
                Regenerate
              </button>
            )}
            {error && <ErrorMessage code={error} onRetry={handleRegenerate} />}
          </div>
        </div>
      </div>
      {hasNewMessages && (
        <button
          type="button"
          onClick={handleShowNew}
          className="absolute bottom-3 left-1/2 h-11 -translate-x-1/2 rounded-full bg-accent px-5 text-sm font-medium text-on-accent shadow-lg"
        >
          New messages <span aria-hidden="true">↓</span>
        </button>
      )}
    </div>
  );
}
