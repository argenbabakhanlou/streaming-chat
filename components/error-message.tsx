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
      className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-700 px-4 py-3 dark:border-red-400"
    >
      <p>{ERROR_TEXT[code]}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg border border-foreground/50 px-4 py-2 font-medium"
      >
        Retry
      </button>
    </div>
  );
}
