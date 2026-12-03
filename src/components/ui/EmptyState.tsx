'use client';

import { Database, Inbox, Plus } from 'lucide-react';
import { useExpenseActions } from '@/components/providers/ExpenseActionsProvider';
import { useExpenses } from '@/components/providers/ExpensesProvider';
import { useToast } from '@/components/providers/ToastProvider';

export function NoExpensesState() {
  const { openCreate } = useExpenseActions();
  const { loadSampleData } = useExpenses();
  const { toast } = useToast();

  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <Inbox className="h-6 w-6" aria-hidden />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-900">No expenses yet</h2>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        Add your first expense to start seeing where your money goes, or load six months of sample
        data to explore the app.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus className="h-4 w-4" aria-hidden />
          Add expense
        </button>
        <button
          type="button"
          onClick={() => {
            loadSampleData();
            toast({ type: 'info', title: 'Sample data loaded', description: 'Six months of demo expenses added.' });
          }}
          className="btn btn-secondary"
        >
          <Database className="h-4 w-4" aria-hidden />
          Load sample data
        </button>
      </div>
    </div>
  );
}
