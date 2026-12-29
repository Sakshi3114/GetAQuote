"use client";

import type { Category, QuoteRequest } from "@quotes/shared";
import { useEffect, useState } from "react";
import { listRequests } from "@/lib/api";
import { CategoryFilter } from "./category-filter";
import { RequestForm } from "./request-form";
import { RequestList, type ListState } from "./request-list";

export function QuoteBoard() {
  const [category, setCategory] = useState<Category | null>(null);
  const [list, setList] = useState<ListState>({ status: "loading" });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // Cancels the previous call, so a slow old answer can't replace a newer one.
    const controller = new AbortController();
    listRequests(category, controller.signal)
      .then((requests) => setList({ status: "ready", requests }))
      .catch((error: Error) => {
        if (!controller.signal.aborted) setList({ status: "error", message: error.message });
      });
    return () => controller.abort();
  }, [category, reloadCount]);

  function reload() {
    setList({ status: "loading" });
    setReloadCount((count) => count + 1);
  }

  function chooseCategory(next: Category | null) {
    if (next === category) return;
    setList({ status: "loading" });
    setCategory(next);
  }

  function handleCreated(created: QuoteRequest) {
    // Clear a filter that would hide the request the user just added.
    if (category && category !== created.category) setCategory(null);
    reload();
  }

  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[22rem_1fr]">
      <RequestForm onCreated={handleCreated} />
      <section aria-labelledby="requests-heading" className="min-w-0">
        <h2 id="requests-heading" className="text-xl font-semibold">
          Open requests
        </h2>
        <CategoryFilter selected={category} onSelect={chooseCategory} />
        <RequestList state={list} category={category} onRetry={reload} />
      </section>
    </div>
  );
}
