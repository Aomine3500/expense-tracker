'use client';

import { Search, X } from 'lucide-react';
import { DEFAULT_FILTERS, hasActiveFilters } from '@/lib/filters';
import { toISODate, todayISO } from '@/lib/format';
import { CATEGORIES, type Category, type ExpenseFilters, type SortKey } from '@/lib/types';

interface Props {
  filters: ExpenseFilters;
  onChange: (filters: ExpenseFilters) => void;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
}

function presets(): { label: string; start: string; end: string }[] {
  const now = new Date();
  const today = todayISO();
  return [
    { label: 'This month', start: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)), end: today },
    {
      label: 'Last month',
      start: toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      end: toISODate(new Date(now.getFullYear(), now.getMonth(), 0)),
    },
    { label: 'Last 90 days', start: toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 89)), end: today },
    { label: 'This year', start: toISODate(new Date(now.getFullYear(), 0, 1)), end: today },
  ];
}

export function ExpenseFiltersBar({ filters, onChange, sort, onSortChange }: Props) {
  const update = (patch: Partial<ExpenseFilters>) => onChange({ ...filters, ...patch });
  const rangeInvalid = Boolean(filters.startDate && filters.endDate && filters.startDate > filters.endDate);

  return (
    <div className="card p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <label htmlFor="search" className="sr-only">
            Search expenses
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            id="search"
            type="search"
            placeholder="Search description, category or amount"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className="input pl-9"
          />
        </div>
        <div className="md:col-span-3">
          <label htmlFor="category-filter" className="sr-only">
            Category
          </label>
          <select
            id="category-filter"
            value={filters.category}
            onChange={(e) => update({ category: e.target.value as Category | 'All' })}
            className="input"
          >
            <option value="All">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-4">
          <label htmlFor="sort" className="sr-only">
            Sort by
          </label>
          <select id="sort" value={sort} onChange={(e) => onSortChange(e.target.value as SortKey)} className="input">
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="amount-desc">Highest amount</option>
            <option value="amount-asc">Lowest amount</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2">
          <label htmlFor="start-date" className="w-10 shrink-0 text-xs font-medium text-slate-500 lg:w-auto">
            From
          </label>
          <input
            id="start-date"
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) => update({ startDate: e.target.value })}
            className={`input lg:w-40 ${rangeInvalid ? 'input-error' : ''}`}
          />
          <label htmlFor="end-date" className="shrink-0 text-xs font-medium text-slate-500">
            To
          </label>
          <input
            id="end-date"
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) => update({ endDate: e.target.value })}
            className={`input lg:w-40 ${rangeInvalid ? 'input-error' : ''}`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {presets().map((p) => {
            const active = filters.startDate === p.start && filters.endDate === p.end;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => update({ startDate: p.start, endDate: p.end })}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            );
          })}
          {hasActiveFilters(filters) && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_FILTERS)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
              Clear filters
            </button>
          )}
        </div>
      </div>
      {rangeInvalid && (
        <p className="mt-2 text-xs font-medium text-rose-600" role="alert">
          The start date is after the end date.
        </p>
      )}
    </div>
  );
}
