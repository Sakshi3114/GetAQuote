import { z } from "zod";

// One set of rules, used by the form (instant feedback) and the API (the real gate).

export const CATEGORIES = [
  "Cleaning",
  "AC Repair",
  "Plumbing",
  "Electrical",
  "Painting",
  "Moving",
] as const;

export const CITIES = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Al Ain",
  "Ras Al Khaimah",
  "Fujairah",
  "Umm Al Quwain",
] as const;

export const MAX_BUDGET_AED = 1_000_000;

export const categorySchema = z.enum(CATEGORIES, {
  error: "Choose a category from the list.",
});

export const requestIdSchema = z.coerce
  .number({ error: "Request ID must be a number." })
  .int("Request ID must be a whole number.")
  .min(1, "Request ID must be at least 1.")
  .max(2_147_483_647, "Request ID is too large.");

export const newRequestSchema = z.object({
  title: z
    .string({ error: "Enter a title." })
    .trim()
    .min(5, "Title must be at least 5 characters.")
    .max(80, "Title must be 80 characters or fewer.")
    .regex(/^\P{Cc}*$/u, "Title must be a single line of plain text."),
  category: categorySchema,
  budgetAed: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Enter your budget in AED."
          : "Budget must be a number.",
    })
    .min(1, "Budget must be at least AED 1.")
    .max(MAX_BUDGET_AED, "Budget must be AED 1,000,000 or less.")
    .refine(Number.isInteger, "Enter a whole number of dirhams, without fils."),
  city: z.enum(CITIES, { error: "Choose a city from the list." }),
});

export type Category = z.infer<typeof categorySchema>;
export type NewRequest = z.infer<typeof newRequestSchema>;
export type FieldErrors = Partial<Record<keyof NewRequest, string>>;

export type QuoteRequest = {
  id: number;
  title: string;
  category: string;
  budgetAed: number;
  city: string;
  createdAt: string;
  quoteCount: number;
};

export type Quote = {
  id: number;
  providerName: string;
  priceAed: number;
  createdAt: string;
};

/** Keeps the first message for each field, which is all the form has room to show. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof NewRequest | undefined;
    if (field) fields[field] ??= issue.message;
  }
  return fields;
}
