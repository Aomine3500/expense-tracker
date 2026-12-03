import { monthKeyOf, roundToCents } from './format';
import { CATEGORIES, type Category, type Expense } from './types';

export function sumAmounts(expenses: Expense[]): number {
  return roundToCents(expenses.reduce((acc, e) => acc + e.amount, 0));
}

export function inMonth(expenses: Expense[], monthKey: string): Expense[] {
  return expenses.filter((e) => e.date.startsWith(monthKey));
}

export interface CategoryTotal {
  category: Category;
  total: number;
  count: number;
  share: number;
}

export function categoryTotals(expenses: Expense[]): CategoryTotal[] {
  const grand = sumAmounts(expenses);
  return CATEGORIES.map((category) => {
    const items = expenses.filter((e) => e.category === category);
    const total = sumAmounts(items);
    return { category, total, count: items.length, share: grand > 0 ? total / grand : 0 };
  })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.total - a.total);
}

export interface MonthTotal {
  key: string;
  label: string;
  fullLabel: string;
  total: number;
  isCurrent: boolean;
}

export function monthlyTotals(expenses: Expense[], months = 6, ref = new Date()): MonthTotal[] {
  const out: MonthTotal[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(ref.getFullYear(), ref.getMonth() - i, 1);
    const key = monthKeyOf(d);
    out.push({
      key,
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      fullLabel: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      total: sumAmounts(inMonth(expenses, key)),
      isCurrent: i === 0,
    });
  }
  return out;
}

export interface DashboardStats {
  total: number;
  count: number;
  thisMonth: number;
  thisMonthCount: number;
  lastMonth: number;
  /** Percentage change vs last month, or null when there is no prior data. */
  monthChange: number | null;
  topCategory: (CategoryTotal & { scope: 'month' | 'all' }) | null;
  dailyAverage: number;
  daysElapsed: number;
}

export function dashboardStats(expenses: Expense[], ref = new Date()): DashboardStats {
  const thisKey = monthKeyOf(ref);
  const lastKey = monthKeyOf(new Date(ref.getFullYear(), ref.getMonth() - 1, 1));
  const thisMonthItems = inMonth(expenses, thisKey);
  const thisMonth = sumAmounts(thisMonthItems);
  const lastMonth = sumAmounts(inMonth(expenses, lastKey));

  const monthTop = categoryTotals(thisMonthItems)[0];
  const allTop = categoryTotals(expenses)[0];
  const topCategory = monthTop
    ? { ...monthTop, scope: 'month' as const }
    : allTop
      ? { ...allTop, scope: 'all' as const }
      : null;

  const daysElapsed = ref.getDate();

  return {
    total: sumAmounts(expenses),
    count: expenses.length,
    thisMonth,
    thisMonthCount: thisMonthItems.length,
    lastMonth,
    monthChange: lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : null,
    topCategory,
    dailyAverage: roundToCents(thisMonth / daysElapsed),
    daysElapsed,
  };
}
