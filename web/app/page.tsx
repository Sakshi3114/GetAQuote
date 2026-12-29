import { QuoteBoard } from "@/components/quote-board";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Request a quote</h1>
      <p className="mt-2 max-w-prose text-muted">
        Tell local providers what you need done and what you want to spend.
      </p>
      <QuoteBoard />
    </main>
  );
}
