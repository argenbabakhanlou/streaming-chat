import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_MESSAGE_LENGTH } from "@/lib/chat";

type ChatInputProps = {
  onSend: (content: string) => void;
  onStop: () => void;
  isBusy: boolean;
};

export function ChatInput({ onSend, onStop, isBusy }: ChatInputProps) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = !isBusy && draft.trim() !== "";

  function send() {
    if (!canSend) return;
    onSend(draft);
    setDraft("");
  }

  function handleStop() {
    onStop();
    // The stop button is about to disappear, and would take the keyboard focus with it.
    inputRef.current?.focus();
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
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl px-4 pt-2 pb-3">
      <label htmlFor="message" className="sr-only">
        Your message
      </label>
      <div className="flex items-end gap-2">
        {/* Stays enabled while an answer streams in. Disabling it would lose the user's focus and
            close the keyboard on phones, so we only block sending. */}
        <textarea
          ref={inputRef}
          id="message"
          rows={1}
          value={draft}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Ask about a contract clause"
          aria-describedby="message-hint"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          className="field-sizing-content max-h-40 min-h-12 flex-1 resize-none rounded-xl border border-border bg-surface px-4 py-[0.6875rem] placeholder:text-muted"
        />
        {isBusy ? (
          <button
            key="stop"
            type="button"
            onClick={handleStop}
            className="h-12 w-20 rounded-xl border border-border bg-surface font-medium hover:border-accent"
          >
            Stop
          </button>
        ) : (
          <button
            key="send"
            type="submit"
            disabled={!canSend}
            className="h-12 w-20 rounded-xl bg-accent font-medium text-on-accent disabled:bg-bubble disabled:text-muted"
          >
            Send
          </button>
        )}
      </div>
      <p id="message-hint" className="mt-2 text-xs text-muted">
        General information, not legal advice.
        <span className="hidden sm:inline">
          {" "}
          Enter to send, Shift+Enter for a new line, Esc to stop.
        </span>
      </p>
    </form>
  );
}
