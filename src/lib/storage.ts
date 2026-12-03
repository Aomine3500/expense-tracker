import { isCategory, type Expense } from './types';

export const STORAGE_KEY = 'tally.expenses.v1';

function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== 'object') return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.id === 'string' &&
    typeof e.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
    typeof e.amount === 'number' &&
    Number.isFinite(e.amount) &&
    isCategory(e.category) &&
    typeof e.description === 'string'
  );
}

/** Throws if localStorage is unavailable; returns [] for missing or corrupt data. */
export function loadExpenses(): Expense[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isExpense).map((e) => ({
      ...e,
      createdAt: e.createdAt ?? new Date().toISOString(),
      updatedAt: e.updatedAt ?? e.createdAt ?? new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

/** Throws on quota errors or when storage is unavailable. */
export function saveExpenses(expenses: Expense[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
