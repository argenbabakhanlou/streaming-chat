import type { ChatStatus, Message } from "@/store/chat-store";
import { MessageItem } from "./message-item";

type MessageListProps = {
  messages: Message[];
  status: ChatStatus;
};

export function MessageList({ messages, status }: MessageListProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <ul className="flex flex-col gap-6">
        {messages.map((message) => (
          <MessageItem key={message.id} role={message.role} content={message.content} />
        ))}
      </ul>
      {status === "waiting" && <p className="mt-6">Thinking…</p>}
      {status === "error" && (
        <p role="alert" className="mt-6">
          Something went wrong and the answer didn&apos;t come through.
        </p>
      )}
    </div>
  );
}
