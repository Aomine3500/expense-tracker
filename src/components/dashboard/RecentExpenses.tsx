'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useExpenseActions } from '@/components/providers/ExpenseActionsProvider';
import { CategoryIcon } from '@/components/ui/CategoryBadge';
import { formatCurrency, formatShortDate } from '@/lib/format';
import type { Expense } from '@/lib/types';

export function RecentExpenses({ expenses }: { expenses: Expense[] }) {
  const { openEdit } = useExpenseActions();
  return (
    <div className="card">
      <div className="flex items-center justify-between px-5 pb-2 pt-5 sm:px-6">
        <h2 className="text-sm font-semibold text-slate-900">Recent expenses</h2>
        <Link
          href="/expenses"
          className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800"
        >
          View all
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <ul className="divide-y divide-slate-100 px-2 pb-2">
        {expenses.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => openEdit(e)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-slate-50 sm:px-4"
              aria-label={`Edit ${e.description}`}
            >
              <CategoryIcon category={e.category} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{e.description}</p>
                <p className="text-xs text-slate-500">
                  {e.category} · {formatShortDate(e.date)}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums text-slate-900">{formatCurrency(e.amount)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
