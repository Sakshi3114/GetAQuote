import { CATEGORIES, type Category } from "@quotes/shared";

type Props = {
  selected: Category | null;
  onSelect: (category: Category | null) => void;
};

export function CategoryFilter({ selected, onSelect }: Props) {
  return (
    <div role="group" aria-label="Filter by category" className="mt-4 flex flex-wrap gap-2">
      {[null, ...CATEGORIES].map((category) => (
        <button
          key={category ?? "all"}
          type="button"
          aria-pressed={category === selected}
          onClick={() => onSelect(category)}
          className="min-h-11 cursor-pointer rounded-full border border-line bg-white px-4 text-sm font-medium hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
        >
          {category ?? "All"}
        </button>
      ))}
    </div>
  );
}
