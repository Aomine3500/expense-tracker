'use client';

import { Download, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useExpenses } from '@/components/providers/ExpensesProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { NoExpensesState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { sumAmounts } from '@/lib/analytics';
import { downloadExpensesCsv } from '@/lib/csv';
import { DEFAULT_FILTERS, filterExpenses, hasActiveFilters, sortExpenses } from '@/lib/filters';
import { formatCurrency } from '@/lib/format';
import type { ExpenseFilters, SortKey } from '@/lib/types';
import { ExpenseFiltersBar } from './ExpenseFiltersBar';
import { ExpenseList } from './ExpenseList';

export function ExpensesView() {
  const { expenses, isLoaded } = useExpenses();
  const { toast } = useToast();
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortKey>('date-desc');

  const visible = useMemo(
    () => sortExpenses(filterExpenses(expenses, filters), sort),
    [expenses, filters, sort],
  );
  const total = sumAmounts(visible);
  const filtered = hasActiveFilters(filters);

  const handleExport = () => {
    try {
      const filename = downloadExpensesCsv(visible);
      toast({
        type: 'success',
        title: 'Export ready',
        description: `${visible.length} expense${visible.length === 1 ? '' : 's'} saved to ${filename}`,
      });
    } catch {
      toast({ type: 'error', title: 'Export failed', description: 'Your browser blocked the download.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Expenses</h1>
          <p className="mt-1 text-sm text-slate-500">Search, filter, edit and export your spending history.</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={!isLoaded || visible.length === 0}
          className="btn btn-secondary self-start sm:self-auto"
        >
          <Download className="h-4 w-4" aria-hidden />
          Export CSV
        </button>
      </div>

      {!isLoaded ? (
        <ListSkeleton />
      ) : expenses.length === 0 ? (
        <NoExpensesState />
      ) : (
        <>
          <ExpenseFiltersBar filters={filters} onChange={setFilters} sort={sort} onSortChange={setSort} />

          <div className="flex items-center justify-between px-1 text-sm" aria-live="polite">
            <p className="text-slate-500">
              {filtered ? 'Showing ' : ''}
              <span className="font-medium text-slate-900">{visible.length}</span>
              {filtered ? ` of ${expenses.length}` : ''} expense{visible.length === 1 && !filtered ? '' : 's'}
            </p>
            <p className="text-slate-500">
              Total <span className="font-semibold tabular-nums text-slate-900">{formatCurrency(total)}</span>
            </p>
          </div>

          {visible.length > 0 ? (
            <ExpenseList expenses={visible} />
          ) : (
            <div className="card flex flex-col items-center px-6 py-14 text-center">
              <SearchX className="h-8 w-8 text-slate-300" aria-hidden />
              <p className="mt-3 text-sm font-medium text-slate-900">No expenses match these filters</p>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="mt-3 text-sm font-medium text-emerald-700 hover:text-emerald-800"
              >
                Clear filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="card divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
