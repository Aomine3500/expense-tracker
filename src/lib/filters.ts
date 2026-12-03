import type { Expense, ExpenseFilters, SortKey } from './types';

export const DEFAULT_FILTERS: ExpenseFilters = {
  search: '',
  category: 'All',
  startDate: '',
  endDate: '',
};

export function hasActiveFilters(f: ExpenseFilters): boolean {
  return Boolean(f.search.trim() || f.category !== 'All' || f.startDate || f.endDate);
}

export function filterExpenses(expenses: Expense[], f: ExpenseFilters): Expense[] {
  const q = f.search.trim().toLowerCase();
  return expenses.filter((e) => {
    if (f.category !== 'All' && e.category !== f.category) return false;
    if (f.startDate && e.date < f.startDate) return false;
    if (f.endDate && e.date > f.endDate) return false;
    if (q) {
      const haystack = `${e.description} ${e.category} ${e.amount.toFixed(2)}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function sortExpenses(expenses: Expense[], sort: SortKey): Expense[] {
  const copy = [...expenses];
  const byDate = (a: Expense, b: Expense) =>
    a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date);
  switch (sort) {
    case 'date-asc':
      return copy.sort(byDate);
    case 'amount-desc':
      return copy.sort((a, b) => b.amount - a.amount || byDate(b, a));
    case 'amount-asc':
      return copy.sort((a, b) => a.amount - b.amount || byDate(b, a));
    case 'date-desc':
    default:
      return copy.sort((a, b) => byDate(b, a));
  }
}
