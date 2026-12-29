const EXAMPLES = [
  {
    label: "Write a confidentiality clause for a freelance design contract",
    prompt: "Write a confidentiality clause for a freelance design contract.",
  },
  {
    label: "Explain a termination clause in plain English",
    prompt:
      'Explain this termination clause in plain English: "Either party may terminate this Agreement for convenience upon thirty (30) days\' prior written notice. Termination shall not relieve the Client of its obligation to pay for Services rendered prior to the effective date of termination."',
  },
  {
    label: "Write a late payment clause that's firm but friendly",
    prompt: "Write a late payment clause for a small business that's firm but friendly.",
  },
];

export function EmptyState({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="mx-auto my-auto w-full max-w-3xl px-4 py-6">
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          What do you need help with?
        </h2>
        <p className="mt-2 text-muted">
          I can draft simple contract clauses, or explain ones you already have.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {EXAMPLES.map(({ label, prompt }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => onPick(prompt)}
                className="h-full w-full rounded-xl border border-border bg-surface px-4 py-3 text-left hover:border-accent hover:bg-bubble"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
