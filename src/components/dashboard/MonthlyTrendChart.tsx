'use client';

import { useState } from 'react';
import type { MonthTotal } from '@/lib/analytics';
import { formatCompactCurrency, formatCurrency } from '@/lib/format';

function niceMax(value: number): number {
  if (value <= 0) return 100;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const s of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (s * magnitude >= value) return s * magnitude;
  return 10 * magnitude;
}

export function MonthlyTrendChart({ data }: { data: MonthTotal[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.total)));
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((t) => t * max);
  const nonZero = data.filter((d) => d.total > 0);
  const average = nonZero.length ? nonZero.reduce((a, d) => a + d.total, 0) / nonZero.length : 0;
  const focus = active !== null ? data[active] : data[data.length - 1];

  return (
    <div className="card h-full p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Monthly spending</h2>
          <p className="mt-0.5 text-sm text-slate-500">Last {data.length} months</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">{focus.fullLabel}</p>
          <p className="text-lg font-semibold tabular-nums text-slate-900">{formatCurrency(focus.total)}</p>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        {/* Y axis labels, aligned to the plot area */}
        <div className="relative h-52 w-10 shrink-0 text-right text-[11px] tabular-nums text-slate-400">
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 -translate-y-1/2 leading-none"
              style={{ top: `${100 - (t / max) * 100}%` }}
            >
              {formatCompactCurrency(t)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative h-52" onMouseLeave={() => setActive(null)}>
            {ticks.map((t, i) => (
              <div
                key={t}
                className={`pointer-events-none absolute inset-x-0 border-t ${
                  i === ticks.length - 1 ? 'border-slate-300' : 'border-dashed border-slate-200'
                }`}
                style={{ top: `${100 - (t / max) * 100}%` }}
              />
            ))}
            {average > 0 && (
              <div
                className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-emerald-500/70"
                style={{ bottom: `${(average / max) * 100}%` }}
                aria-hidden
              />
            )}
            <div className="relative flex h-full items-end gap-2 sm:gap-4" role="list" aria-label="Monthly spending totals">
              {data.map((d, i) => {
                const pct = (d.total / max) * 100;
                const isActive = active === i || (active === null && d.isCurrent);
                return (
                  <div
                    key={d.key}
                    role="listitem"
                    tabIndex={0}
                    aria-label={`${d.fullLabel}: ${formatCurrency(d.total)}`}
                    className="flex h-full flex-1 cursor-default items-end justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                  >
                    <div
                      className={`w-full max-w-[44px] rounded-t-md transition-all duration-300 ${
                        isActive ? 'bg-slate-900' : 'bg-slate-200'
                      }`}
                      style={{ height: `${d.total > 0 ? Math.max(pct, 1.5) : 0}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-2 flex gap-2 sm:gap-4">
            {data.map((d, i) => {
              const isActive = active === i || (active === null && d.isCurrent);
              return (
                <span
                  key={d.key}
                  className={`flex-1 text-center text-xs ${isActive ? 'font-medium text-slate-900' : 'text-slate-500'}`}
                >
                  {d.label}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {average > 0 && (
        <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <span className="inline-block h-0.5 w-4 rounded bg-emerald-500/70" aria-hidden />
          Average {formatCurrency(average)} per month with spending
        </p>
      )}
    </div>
  );
}
