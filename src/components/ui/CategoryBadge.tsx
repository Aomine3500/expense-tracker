import { CATEGORY_META } from '@/lib/categories';
import type { Category } from '@/lib/types';

export function CategoryBadge({ category }: { category: Category }) {
  const { badge, icon: Icon } = CATEGORY_META[category];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badge}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {category}
    </span>
  );
}

export function CategoryIcon({ category, className = '' }: { category: Category; className?: string }) {
  const { color, icon: Icon } = CATEGORY_META[category];
  return (
    <span
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${className}`}
      style={{ backgroundColor: `${color}1a`, color }}
    >
      <Icon className="h-[18px] w-[18px]" aria-hidden />
    </span>
  );
}
