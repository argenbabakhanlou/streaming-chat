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
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-6 overflow-y-auto p-4">
      <div>
        <h2 className="text-2xl font-semibold">What do you need help with?</h2>
        <p className="mt-2">
          I can draft simple contract clauses, or explain ones you already have.
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {EXAMPLES.map(({ label, prompt }) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => onPick(prompt)}
              className="w-full rounded-xl border border-foreground/50 px-4 py-3 text-left hover:bg-foreground/5"
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
