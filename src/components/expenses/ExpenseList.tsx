'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { CategoryBadge, CategoryIcon } from '@/components/ui/CategoryBadge';
import { useExpenseActions } from '@/components/providers/ExpenseActionsProvider';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Expense } from '@/lib/types';

export function ExpenseList({ expenses }: { expenses: Expense[] }) {
  const { openEdit, requestDelete } = useExpenseActions();

  return (
    <div className="card overflow-hidden">
      {/* Desktop table */}
      <table className="hidden w-full text-sm md:table">
        <thead className="border-b border-slate-200 bg-slate-50/60 text-left text-xs font-medium text-slate-500">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium">Date</th>
            <th scope="col" className="px-5 py-3 font-medium">Description</th>
            <th scope="col" className="px-5 py-3 font-medium">Category</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Amount</th>
            <th scope="col" className="w-24 px-5 py-3"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {expenses.map((e) => (
            <tr key={e.id} className="group transition hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">{formatDate(e.date)}</td>
              <td className="max-w-xs truncate px-5 py-3.5 font-medium text-slate-900" title={e.description}>
                {e.description}
              </td>
              <td className="px-5 py-3.5">
                <CategoryBadge category={e.category} />
              </td>
              <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                {formatCurrency(e.amount)}
              </td>
              <td className="px-5 py-3.5">
                <RowActions expense={e} onEdit={openEdit} onDelete={requestDelete} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile list */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {expenses.map((e) => (
          <li key={e.id} className="flex items-center gap-3 px-4 py-3.5">
            <CategoryIcon category={e.category} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{e.description}</p>
              <p className="text-xs text-slate-500">
                {formatDate(e.date)} · {e.category}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-sm font-semibold tabular-nums text-slate-900">{formatCurrency(e.amount)}</span>
              <RowActions expense={e} onEdit={openEdit} onDelete={requestDelete} compact />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RowActions({
  expense,
  onEdit,
  onDelete,
  compact = false,
}: {
  expense: Expense;
  onEdit: (e: Expense) => void;
  onDelete: (e: Expense) => void;
  compact?: boolean;
}) {
  const base = compact ? 'p-1' : 'p-1.5';
  return (
    <div
      className={`flex justify-end gap-0.5 ${compact ? '' : 'opacity-60 transition group-hover:opacity-100 group-focus-within:opacity-100'}`}
    >
      <button
        type="button"
        onClick={() => onEdit(expense)}
        className={`${base} rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900`}
        aria-label={`Edit ${expense.description}`}
        title="Edit"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onDelete(expense)}
        className={`${base} rounded-md text-slate-500 hover:bg-rose-50 hover:text-rose-600`}
        aria-label={`Delete ${expense.description}`}
        title="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
