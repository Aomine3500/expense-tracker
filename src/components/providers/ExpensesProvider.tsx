'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { generateSampleExpenses } from '@/lib/sampleData';
import { sortExpenses } from '@/lib/filters';
import { STORAGE_KEY, createId, loadExpenses, saveExpenses } from '@/lib/storage';
import type { Expense, ExpenseInput } from '@/lib/types';
import { useToast } from './ToastProvider';

interface ExpensesContextValue {
  /** Sorted newest first */
  expenses: Expense[];
  isLoaded: boolean;
  storageError: string | null;
  addExpense: (input: ExpenseInput) => Expense;
  updateExpense: (id: string, input: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  loadSampleData: () => void;
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

export function ExpensesProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const skipNextSave = useRef(true);

  // Hydrate from localStorage on the client only.
  useEffect(() => {
    try {
      setExpenses(loadExpenses());
    } catch {
      setStorageError(
        'Your browser is blocking local storage, so expenses will not be saved after you close this tab.',
      );
    }
    setIsLoaded(true);
  }, []);

  // Persist after every change (skipping the initial hydration).
  useEffect(() => {
    if (!isLoaded) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    try {
      saveExpenses(expenses);
    } catch {
      toast({
        type: 'error',
        title: 'Could not save changes',
        description: 'Local storage is full or unavailable. Export your data to keep a copy.',
      });
    }
  }, [expenses, isLoaded, toast]);

  // Keep multiple open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        skipNextSave.current = true;
        setExpenses(loadExpenses());
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addExpense = useCallback((input: ExpenseInput) => {
    const now = new Date().toISOString();
    const expense: Expense = { id: createId(), ...input, createdAt: now, updatedAt: now };
    setExpenses((prev) => [expense, ...prev]);
    return expense;
  }, []);

  const updateExpense = useCallback((id: string, input: ExpenseInput) => {
    const now = new Date().toISOString();
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, ...input, updatedAt: now } : e)));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const loadSampleData = useCallback(() => {
    setExpenses((prev) => [...generateSampleExpenses(), ...prev]);
  }, []);

  const sorted = useMemo(() => sortExpenses(expenses, 'date-desc'), [expenses]);

  const value = useMemo<ExpensesContextValue>(
    () => ({
      expenses: sorted,
      isLoaded,
      storageError,
      addExpense,
      updateExpense,
      deleteExpense,
      loadSampleData,
    }),
    [sorted, isLoaded, storageError, addExpense, updateExpense, deleteExpense, loadSampleData],
  );

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses(): ExpensesContextValue {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpensesProvider');
  return ctx;
}
