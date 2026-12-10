import { HalalBadge } from "@/components/ui/HalalBadge";
import { ingredientNameIn } from "@/lib/dishes/text-id";
import type { Strings } from "@/lib/strings";
import type { Language } from "@/lib/types";

/** "[✓ Halal swap] for Guanciale" on list lines produced by a swap. */
export function SwapTag({ from, t, language, extra }: { from: string; t: Strings; language: Language; extra?: string }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
      <HalalBadge t={t} status="halal" label={t.swap.tag} />
      {t.swap.forOriginal(ingredientNameIn(from, language))}
      {extra && ` · ${extra}`}
    </span>
  );
}
