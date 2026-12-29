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
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <ul className="flex flex-col gap-6">
        {messages.map((message) => (
          <MessageItem key={message.id} role={message.role} content={message.content} />
        ))}
      </ul>
      {status === "waiting" && <p className="mt-6">Thinking…</p>}
      {status === "idle" && (
        <button
          type="button"
          onClick={onRegenerate}
          className="mt-4 rounded-lg border border-foreground/50 px-4 py-2 text-sm font-medium"
        >
          Regenerate
        </button>
      )}
      {error && <ErrorMessage code={error} onRetry={onRegenerate} />}
    </div>
  );
}
