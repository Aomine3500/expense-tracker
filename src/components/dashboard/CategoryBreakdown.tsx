'use client';

import { useMemo, useState } from 'react';
import { categoryTotals, inMonth, sumAmounts } from '@/lib/analytics';
import { CATEGORY_META } from '@/lib/categories';
import { formatCurrency, monthKeyOf } from '@/lib/format';
import type { Expense } from '@/lib/types';

type Scope = 'month' | 'all';

const SIZE = 168;
const STROKE = 22;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 2;

export function CategoryBreakdown({ expenses }: { expenses: Expense[] }) {
  const [scope, setScope] = useState<Scope>('month');
  const [hovered, setHovered] = useState<string | null>(null);

  const scoped = useMemo(
    () => (scope === 'month' ? inMonth(expenses, monthKeyOf(new Date())) : expenses),
    [expenses, scope],
  );
  const totals = useMemo(() => categoryTotals(scoped), [scoped]);
  const grand = sumAmounts(scoped);
  const hoveredItem = totals.find((t) => t.category === hovered);

  let offset = 0;
  const segments = totals.map((t) => {
    const length = t.share * CIRCUMFERENCE;
    const seg = {
      ...t,
      dash: `${Math.max(length - (totals.length > 1 ? GAP : 0), 0.5)} ${CIRCUMFERENCE}`,
      offset: -offset,
    };
    offset += length;
    return seg;
  });

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">By category</h2>
          <p className="mt-0.5 text-sm text-slate-500">Where your money goes</p>
        </div>
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium" role="tablist">
          {(['month', 'all'] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={scope === s}
              onClick={() => setScope(s)}
              className={`rounded-md px-2.5 py-1 transition ${
                scope === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {s === 'month' ? 'This month' : 'All time'}
            </button>
          ))}
        </div>
      </div>

      {totals.length === 0 ? (
        <div className="flex h-56 items-center justify-center text-sm text-slate-500">
          No spending {scope === 'month' ? 'this month' : 'recorded'} yet.
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center lg:flex-col">
          <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
            <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90" aria-hidden>
              <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="#f1f5f9" strokeWidth={STROKE} />
              {segments.map((s) => (
                <circle
                  key={s.category}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={CATEGORY_META[s.category].color}
                  strokeWidth={hovered === s.category ? STROKE + 4 : STROKE}
                  strokeDasharray={s.dash}
                  strokeDashoffset={s.offset}
                  opacity={hovered && hovered !== s.category ? 0.35 : 1}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHovered(s.category)}
                  onMouseLeave={() => setHovered(null)}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs text-slate-500">{hoveredItem ? hoveredItem.category : 'Total'}</span>
              <span className="text-base font-semibold tabular-nums text-slate-900">
                {formatCurrency(hoveredItem ? hoveredItem.total : grand)}
              </span>
              {hoveredItem && (
                <span className="text-xs tabular-nums text-slate-500">{Math.round(hoveredItem.share * 100)}%</span>
              )}
            </div>
          </div>

          <ul className="w-full flex-1 space-y-2.5">
            {totals.map((t) => (
              <li
                key={t.category}
                onMouseEnter={() => setHovered(t.category)}
                onMouseLeave={() => setHovered(null)}
                className={`rounded-md transition ${hovered && hovered !== t.category ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CATEGORY_META[t.category].color }} />
                    {t.category}
                  </span>
                  <span className="whitespace-nowrap tabular-nums">
                    <span className="font-medium text-slate-900">{formatCurrency(t.total)}</span>
                    <span className="ml-2 inline-block w-9 text-right text-xs text-slate-400">
                      {Math.round(t.share * 100)}%
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${t.share * 100}%`, backgroundColor: CATEGORY_META[t.category].color }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
