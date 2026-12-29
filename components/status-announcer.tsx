import type { ChatStatus } from "@/store/chat-store";

// Errors are missing on purpose. The error message is an alert, so it announces itself.
const ANNOUNCEMENTS: Record<ChatStatus, string> = {
  idle: "",
  waiting: "Writing an answer.",
  streaming: "Writing an answer.",
  finished: "Answer finished.",
  stopped: "Answer stopped.",
  error: "",
};

// Tells screen reader users when an answer starts and ends. Reading out every word as it
// arrived would be unbearable, so they can go through the answer at their own pace instead.
export function StatusAnnouncer({ status }: { status: ChatStatus }) {
  return (
    <p role="status" className="sr-only">
      {ANNOUNCEMENTS[status]}
    </p>
  );
}
