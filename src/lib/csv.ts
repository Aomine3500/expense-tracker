import { todayISO } from './format';
import type { Expense } from './types';

/** Quotes a text cell and neutralizes spreadsheet formula injection. */
function escapeCell(value: string): string {
  let s = value;
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function expensesToCsv(expenses: Expense[]): string {
  const header = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((e) =>
    [e.date, escapeCell(e.category), escapeCell(e.description), e.amount.toFixed(2)].join(','),
  );
  return [header.join(','), ...rows].join('\r\n');
}

export function downloadExpensesCsv(expenses: Expense[]): string {
  const filename = `expenses-${todayISO()}.csv`;
  // BOM so Excel opens the file as UTF-8.
  const blob = new Blob(['﻿' + expensesToCsv(expenses)], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  return filename;
}
