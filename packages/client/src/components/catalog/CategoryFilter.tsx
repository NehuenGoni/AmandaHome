import type { Category } from "@amanda/shared";
import { cn } from "@/lib/utils";
import { capitalizeFirst } from "@/lib/text";

interface CategoryFilterProps {
  categories: Category[];
  activeSlug?: string;
  onSelect: (category: Category | null) => void;
}

export function CategoryFilter({ categories, activeSlug, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn(
          "min-h-11 rounded-full border-2 px-5 py-2 text-base font-medium transition-colors",
          !activeSlug
            ? "border-primary bg-primary text-on-primary"
            : "border-field bg-surface text-text hover:bg-surface-alt",
        )}
      >
        Todas
      </button>
      {categories.map((category) => (
        <button
          key={category._id}
          type="button"
          onClick={() => onSelect(category)}
          className={cn(
            "min-h-11 rounded-full border-2 px-5 py-2 text-base font-medium transition-colors",
            activeSlug === category.slug
              ? "border-primary bg-primary text-on-primary"
              : "border-field bg-surface text-text hover:bg-surface-alt",
          )}
        >
          {capitalizeFirst(category.name)}
        </button>
      ))}
    </div>
  );
}
