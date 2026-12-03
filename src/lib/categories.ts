import { Car, Film, Package, Receipt, ShoppingBag, Utensils, type LucideIcon } from 'lucide-react';
import type { Category } from './types';

export interface CategoryMeta {
  /** Hex color used for charts */
  color: string;
  /** Tailwind classes for badges */
  badge: string;
  icon: LucideIcon;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  Food: { color: '#f97316', badge: 'bg-orange-50 text-orange-700 ring-orange-600/15', icon: Utensils },
  Transportation: { color: '#3b82f6', badge: 'bg-blue-50 text-blue-700 ring-blue-600/15', icon: Car },
  Entertainment: { color: '#ec4899', badge: 'bg-pink-50 text-pink-700 ring-pink-600/15', icon: Film },
  Shopping: { color: '#8b5cf6', badge: 'bg-violet-50 text-violet-700 ring-violet-600/15', icon: ShoppingBag },
  Bills: { color: '#14b8a6', badge: 'bg-teal-50 text-teal-700 ring-teal-600/15', icon: Receipt },
  Other: { color: '#94a3b8', badge: 'bg-slate-100 text-slate-700 ring-slate-600/15', icon: Package },
};
