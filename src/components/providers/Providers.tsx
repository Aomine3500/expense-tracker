'use client';

import { ExpenseActionsProvider } from './ExpenseActionsProvider';
import { ExpensesProvider } from './ExpensesProvider';
import { ToastProvider } from './ToastProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <ExpensesProvider>
        <ExpenseActionsProvider>{children}</ExpenseActionsProvider>
      </ExpensesProvider>
    </ToastProvider>
  );
}
