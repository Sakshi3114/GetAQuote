import type { Quote } from "@quotes/shared";
import { useEffect, useState } from "react";
import { listQuotes } from "@/lib/api";

type Props = { id: string; requestId: number; budgetAed: number };

function compareToBudget(priceAed: number, budgetAed: number): string {
  const difference = budgetAed - priceAed;
  if (difference === 0) return "Matches budget";
  const amount = `AED ${Math.abs(difference).toLocaleString("en-US")}`;
  return difference > 0 ? `${amount} under budget` : `${amount} over budget`;
}

export function QuoteList({ id, requestId, budgetAed }: Props) {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    listQuotes(requestId, controller.signal)
      .then(setQuotes)
      .catch((error: Error) => {
        if (!controller.signal.aborted) setError(error.message);
      });
    return () => controller.abort();
  }, [requestId]);

  return (
    <div id={id} className="mt-4 rounded-lg bg-canvas px-4 py-1">
      {error && (
        <p role="alert" className="py-3 text-sm text-danger">
          {error}
        </p>
      )}
      {!error && !quotes && (
        <p role="status" className="py-3 text-sm text-muted">
          Loading quotes…
        </p>
      )}
      {quotes && (
        <ul className="divide-y divide-line">
          {quotes.map((quote) => (
            <li
              key={quote.id}
              className="flex justify-between gap-4 py-3 text-sm"
            >
              <span className="font-medium">{quote.providerName}</span>
              <span className="text-right">
                <span className="block font-semibold">
                  AED {quote.priceAed.toLocaleString("en-US")}
                </span>
                <span className="text-muted">
                  {compareToBudget(quote.priceAed, budgetAed)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
