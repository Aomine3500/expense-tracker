'use client';

import { useMemo } from 'react';
import { useExpenses } from '@/components/providers/ExpensesProvider';
import { NoExpensesState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { dashboardStats, monthlyTotals } from '@/lib/analytics';
import { CategoryBreakdown } from './CategoryBreakdown';
import { MonthlyTrendChart } from './MonthlyTrendChart';
import { RecentExpenses } from './RecentExpenses';
import { SummaryCards } from './SummaryCards';

export function DashboardView() {
  const { expenses, isLoaded } = useExpenses();
  const stats = useMemo(() => dashboardStats(expenses), [expenses]);
  const trend = useMemo(() => monthlyTotals(expenses, 6), [expenses]);
  const now = new Date();
  const monthName = now.toLocaleDateString('en-US', { month: 'long' });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Overview</h1>
        <p className="mt-1 text-sm text-slate-500" suppressHydrationWarning>
          {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      {!isLoaded ? (
        <DashboardSkeleton />
      ) : expenses.length === 0 ? (
        <NoExpensesState />
      ) : (
        <>
          <SummaryCards stats={stats} monthName={monthName} />
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <MonthlyTrendChart data={trend} />
            </div>
            <div className="lg:col-span-2">
              <CategoryBreakdown expenses={expenses} />
            </div>
          </div>
          <RecentExpenses expenses={expenses.slice(0, 5)} />
        </>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card space-y-3 p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Skeleton className="h-80 rounded-xl lg:col-span-3" />
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
      </div>
    </div>
  );
}
