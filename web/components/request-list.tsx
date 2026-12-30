import type { Category, QuoteRequest } from "@quotes/shared";
import { QuoteList } from "./quote-list";
import { useState } from "react";

export type ListState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; requests: QuoteRequest[] };

type Props = {
  state: ListState;
  category: Category | null;
  onRetry: () => void;
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dubai",
});

export function RequestList({ state, category, onRetry }: Props) {
  if (state.status === "loading") {
    return (
      <p role="status" className="mt-6 text-muted">
        Loading requests…
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <div
        role="alert"
        className="mt-6 rounded-lg bg-danger-soft p-4 text-danger"
      >
        <p>{state.message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 min-h-11 cursor-pointer font-semibold underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (state.requests.length === 0) {
    return (
      <p className="mt-6 text-muted">
        {category ? `No ${category} requests yet.` : "No requests yet."} Use the
        form to add the first one.
      </p>
    );
  }

  return (
    <ul className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
      {state.requests.map((request) => (
        <RequestRow key={request.id} request={request} />
      ))}
    </ul>
  );
}

function RequestRow({ request }: { request: QuoteRequest }) {
  const { id, title, category, city, budgetAed, quoteCount, createdAt } =
    request;
  const [isOpen, setIsOpen] = useState(false);
  const quotesId = `quotes-${id}`;

  return (
    <li className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h3 className="font-semibold wrap-anywhere">{title}</h3>
          <p className="mt-1 text-sm text-muted">
            {category} in {city}, posted{" "}
            {dateFormat.format(new Date(createdAt))}
          </p>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1.5">
          <span className="font-semibold tabular-nums">
            AED {budgetAed.toLocaleString("en-US")}
          </span>
          {quoteCount > 0 ? (
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={isOpen ? quotesId : undefined}
              aria-label={`${isOpen ? "Hide" : "View"} ${quoteCount} ${quoteCount === 1 ? "quote" : "quotes"} for ${title}`}
              onClick={() => setIsOpen(!isOpen)}
              className="min-h-11 cursor-pointer rounded-full bg-brand-soft px-4 text-sm font-medium text-brand-dark hover:underline"
            >
              {isOpen ? "Hide" : "View"} {quoteCount}{" "}
              {quoteCount === 1 ? "quote" : "quotes"}
            </button>
          ) : (
            <span className="rounded-full bg-canvas px-2.5 py-0.5 text-sm font-medium text-muted">
              0 quotes
            </span>
          )}
        </div>
      </div>
      {isOpen && (
        <QuoteList id={quotesId} requestId={id} budgetAed={budgetAed} />
      )}
    </li>
  );
}
