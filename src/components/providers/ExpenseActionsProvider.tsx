'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Expense, ExpenseInput } from '@/lib/types';
import { useExpenses } from './ExpensesProvider';
import { useToast } from './ToastProvider';

interface ExpenseActionsValue {
  openCreate: () => void;
  openEdit: (expense: Expense) => void;
  requestDelete: (expense: Expense) => void;
}

const ExpenseActionsContext = createContext<ExpenseActionsValue | null>(null);

/** Owns the add/edit modal and delete confirmation so any page can trigger them. */
export function ExpenseActionsProvider({ children }: { children: React.ReactNode }) {
  const { addExpense, updateExpense, deleteExpense } = useExpenses();
  const { toast } = useToast();
  const [form, setForm] = useState<{ open: boolean; expense: Expense | null }>({
    open: false,
    expense: null,
  });
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);

  const openCreate = useCallback(() => setForm({ open: true, expense: null }), []);
  const openEdit = useCallback((expense: Expense) => setForm({ open: true, expense }), []);
  const requestDelete = useCallback((expense: Expense) => setPendingDelete(expense), []);
  const closeForm = useCallback(() => setForm((f) => ({ ...f, open: false })), []);
  const closeDelete = useCallback(() => setPendingDelete(null), []);

  const handleSubmit = (input: ExpenseInput) => {
    const summary = `${formatCurrency(input.amount)} · ${input.category}`;
    if (form.expense) {
      updateExpense(form.expense.id, input);
      toast({ type: 'success', title: 'Expense updated', description: summary });
    } else {
      addExpense(input);
      toast({ type: 'success', title: 'Expense added', description: summary });
    }
    closeForm();
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteExpense(pendingDelete.id);
    toast({
      type: 'success',
      title: 'Expense deleted',
      description: `${pendingDelete.description} · ${formatCurrency(pendingDelete.amount)}`,
    });
    setPendingDelete(null);
  };

  const value = useMemo(
    () => ({ openCreate, openEdit, requestDelete }),
    [openCreate, openEdit, requestDelete],
  );

  return (
    <ExpenseActionsContext.Provider value={value}>
      {children}
      <Modal
        open={form.open}
        onClose={closeForm}
        title={form.expense ? 'Edit expense' : 'Add expense'}
        description={
          form.expense ? 'Update the details of this expense.' : 'Record a new purchase or bill.'
        }
      >
        <ExpenseForm
          key={form.expense?.id ?? 'new'}
          initial={form.expense}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      </Modal>
      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={closeDelete}
        onConfirm={confirmDelete}
        title="Delete this expense?"
        confirmLabel="Delete expense"
        message={
          pendingDelete && (
            <>
              <span className="font-medium text-slate-900">{pendingDelete.description}</span> (
              {formatCurrency(pendingDelete.amount)} on {formatDate(pendingDelete.date)}) will be
              permanently removed.
            </>
          )
        }
      />
    </ExpenseActionsContext.Provider>
  );
}

export function useExpenseActions(): ExpenseActionsValue {
  const ctx = useContext(ExpenseActionsContext);
  if (!ctx) throw new Error('useExpenseActions must be used within ExpenseActionsProvider');
  return ctx;
}
