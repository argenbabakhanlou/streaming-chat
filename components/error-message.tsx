import type { ChatErrorCode } from "@/lib/chat";

const ERROR_TEXT: Record<ChatErrorCode, string> = {
  rate_limited: "This demo has hit its free limit for now. Please try again a little later.",
  invalid_request: "That message couldn't be sent. Try rewording it or making it shorter.",
  unavailable: "Something went wrong and the answer didn't come through.",
};

type ErrorMessageProps = {
  code: ChatErrorCode;
  onRetry: () => void;
};

export function ErrorMessage({ code, onRetry }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger bg-surface px-4 py-3"
    >
      <p>{ERROR_TEXT[code]}</p>
      <button
        type="button"
        onClick={onRetry}
        className="h-11 rounded-lg border border-border px-4 font-medium hover:border-accent"
      >
        Retry
      </button>
    </div>
  );
}
