import type { ReactNode } from "react";

/** Attributes that link an input to its label and error message for screen readers. */
type ControlProps = {
  id: string;
  name: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

type Props = {
  name: string;
  label: string;
  error?: string;
  children: (control: ControlProps) => ReactNode;
};

export function Field({ name, label, error, children }: Props) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      {children({
        id: name,
        name,
        // 16px text stops iOS from zooming in when the field gets focus.
        className:
          "mt-1.5 h-12 w-full rounded-lg border border-field bg-white px-3 text-base aria-invalid:border-danger",
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
