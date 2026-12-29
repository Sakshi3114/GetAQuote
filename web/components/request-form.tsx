"use client";

import {
  CATEGORIES,
  CITIES,
  newRequestSchema,
  toFieldErrors,
  type FieldErrors,
  type QuoteRequest,
} from "@quotes/shared";
import { useRef, useState, type FormEvent } from "react";
import { ApiError, createRequest } from "@/lib/api";
import { Field } from "./field";

const emptyForm = { title: "", category: "", budgetAed: "", city: "" };

/** Turns the budget text into a number. Accepts "1,500", and treats blank as missing. */
function parseBudget(text: string): number | undefined {
  const digits = text.replace(/[,\s]/g, "");
  return digits === "" ? undefined : Number(digits);
}

export function RequestForm({ onCreated }: { onCreated: (request: QuoteRequest) => void }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function update(field: keyof typeof emptyForm, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSuccess(null);
  }

  function showFieldErrors(fields: FieldErrors) {
    setErrors(fields);
    const firstInvalid = Object.keys(emptyForm).find((name) => name in fields);
    if (firstInvalid) formRef.current?.querySelector<HTMLElement>(`#${firstInvalid}`)?.focus();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSending) return;
    setFormError(null);
    setSuccess(null);

    const result = newRequestSchema.safeParse({
      ...values,
      budgetAed: parseBudget(values.budgetAed),
    });
    if (!result.success) {
      showFieldErrors(toFieldErrors(result.error));
      return;
    }

    setIsSending(true);
    try {
      const created = await createRequest(result.data);
      setValues(emptyForm);
      setErrors({});
      setSuccess(`"${created.title}" was added.`);
      onCreated(created);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      setFormError(error.message);
      showFieldErrors(error.fields);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="form-heading"
      className="flex flex-col gap-5 rounded-xl border border-line bg-white p-5 lg:sticky lg:top-6"
    >
      <h2 id="form-heading" className="text-xl font-semibold">
        New request
      </h2>

      <Field name="title" label="What do you need done?" error={errors.title}>
        {(control) => (
          <input
            {...control}
            value={values.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="Fix a leaking kitchen sink"
            autoComplete="off"
          />
        )}
      </Field>

      <Field name="category" label="Category" error={errors.category}>
        {(control) => (
          <select
            {...control}
            value={values.category}
            onChange={(event) => update("category", event.target.value)}
          >
            <option value="">Choose a category</option>
            {CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        )}
      </Field>

      <Field name="budgetAed" label="Budget (AED)" error={errors.budgetAed}>
        {(control) => (
          <input
            {...control}
            value={values.budgetAed}
            onChange={(event) => update("budgetAed", event.target.value)}
            inputMode="numeric"
            placeholder="250"
            autoComplete="off"
          />
        )}
      </Field>

      <Field name="city" label="City" error={errors.city}>
        {(control) => (
          <select
            {...control}
            value={values.city}
            onChange={(event) => update("city", event.target.value)}
          >
            <option value="">Choose a city</option>
            {CITIES.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        )}
      </Field>

      {formError && (
        <p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-danger">
          {formError}
        </p>
      )}

      <button
        type="submit"
        aria-disabled={isSending}
        className="h-12 shrink-0 cursor-pointer rounded-lg bg-brand font-semibold text-white hover:bg-brand-dark aria-disabled:cursor-wait aria-disabled:opacity-70"
      >
        {isSending ? "Adding…" : "Add request"}
      </button>

      {/* Always rendered, so screen readers announce the text when it appears. */}
      <p role="status" className="text-sm font-medium wrap-anywhere text-brand-dark empty:-mt-5">
        {success}
      </p>
    </form>
  );
}
