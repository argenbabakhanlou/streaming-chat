import { useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_MESSAGE_LENGTH } from "@/lib/chat";

type ChatInputProps = {
  onSend: (content: string) => void;
  isBusy: boolean;
};

export function ChatInput({ onSend, isBusy }: ChatInputProps) {
  const [draft, setDraft] = useState("");
  const canSend = !isBusy && draft.trim() !== "";

  function send() {
    if (!canSend) return;
    onSend(draft);
    setDraft("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent) {
    // While someone is picking a character in a Japanese or Chinese keyboard, Enter confirms it.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2 p-4">
      <label htmlFor="message" className="sr-only">
        Your message
      </label>
      {/* Stays enabled while an answer streams in. Disabling it would lose the user's focus and
          close the keyboard on phones, so we only block sending. */}
      <textarea
        id="message"
        rows={1}
        value={draft}
        maxLength={MAX_MESSAGE_LENGTH}
        placeholder="Ask about a contract clause"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        className="field-sizing-content max-h-40 min-h-12 flex-1 resize-none rounded-xl border border-foreground/50 px-4 py-3"
      />
      <button
        type="submit"
        disabled={!canSend}
        className="h-12 rounded-xl bg-foreground px-5 font-medium text-background disabled:opacity-50"
      >
        Send
      </button>
    </form>
  );
}
