'use client';

import { CircleAlert } from 'lucide-react';
import { useExpenses } from '@/components/providers/ExpensesProvider';

export function StorageWarning() {
  const { storageError } = useExpenses();
  if (!storageError) return null;
  return (
    <div
      role="alert"
      className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
    >
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      {storageError}
    </div>
  );
}
