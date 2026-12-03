import { ArrowDownRight, ArrowUpRight, CalendarDays, Minus, Wallet } from 'lucide-react';
import { CategoryIcon } from '@/components/ui/CategoryBadge';
import type { DashboardStats } from '@/lib/analytics';
import { formatCurrency } from '@/lib/format';

function Card({ label, children, icon }: { label: string; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="card flex flex-col p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {icon}
      </div>
      {children}
    </div>
  );
}

export function SummaryCards({ stats, monthName }: { stats: DashboardStats; monthName: string }) {
  const change = stats.monthChange;
  const ChangeIcon = change === null || Math.abs(change) < 0.5 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
  const changeClass =
    change === null || Math.abs(change) < 0.5
      ? 'bg-slate-100 text-slate-600'
      : change > 0
        ? 'bg-rose-50 text-rose-700'
        : 'bg-emerald-50 text-emerald-700';

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card label="Total spending" icon={<Wallet className="h-4 w-4 text-slate-400" aria-hidden />}>
        <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-slate-900">
          {formatCurrency(stats.total)}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {stats.count} expense{stats.count === 1 ? '' : 's'} recorded
        </p>
      </Card>

      <Card label={`Spent in ${monthName}`} icon={<CalendarDays className="h-4 w-4 text-slate-400" aria-hidden />}>
        <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-slate-900">
          {formatCurrency(stats.thisMonth)}
        </p>
        <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <span className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium ${changeClass}`}>
            <ChangeIcon className="h-3.5 w-3.5" aria-hidden />
            {change === null ? 'n/a' : `${Math.abs(change).toFixed(0)}%`}
          </span>
          <span>{change === null ? 'no spending last month' : 'vs last month'}</span>
        </div>
      </Card>

      <Card label="Top category">
        {stats.topCategory ? (
          <>
            <div className="mt-3 flex items-center gap-3">
              <CategoryIcon category={stats.topCategory.category} />
              <p className="truncate text-xl font-semibold tracking-tight text-slate-900">
                {stats.topCategory.category}
              </p>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              <span className="tabular-nums">{formatCurrency(stats.topCategory.total)}</span> ·{' '}
              {Math.round(stats.topCategory.share * 100)}% of{' '}
              {stats.topCategory.scope === 'month' ? monthName : 'all time'}
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm text-slate-500">No data yet</p>
        )}
      </Card>

      <Card label="Daily average">
        <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-slate-900">
          {formatCurrency(stats.dailyAverage)}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Over {stats.daysElapsed} day{stats.daysElapsed === 1 ? '' : 's'} of {monthName}
        </p>
      </Card>
    </div>
  );
}
