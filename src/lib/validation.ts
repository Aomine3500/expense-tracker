import { formatCurrency, parseISODate, todayISO } from './format';
import type { Category, ExpenseInput } from './types';

export const MAX_AMOUNT = 1_000_000;
export const DESCRIPTION_MAX = 100;
export const MIN_DATE = '2000-01-01';

export interface ExpenseFormValues {
  date: string;
  amount: string;
  category: Category | '';
  description: string;
}

export type ExpenseFormErrors = Partial<Record<keyof ExpenseFormValues, string>>;

function normalizeAmount(raw: string): string {
  return raw.replace(/[,$\s]/g, '');
}

export function validateExpense(
  values: ExpenseFormValues,
  today: string = todayISO(),
): ExpenseFormErrors {
  const errors: ExpenseFormErrors = {};

  const amount = normalizeAmount(values.amount);
  if (!amount) {
    errors.amount = 'Enter an amount';
  } else if (!/^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(amount)) {
    errors.amount = 'Use a number with up to 2 decimal places';
  } else {
    const n = Number(amount);
    if (n <= 0) errors.amount = 'Amount must be greater than $0.00';
    else if (n > MAX_AMOUNT) errors.amount = `Amount can't exceed ${formatCurrency(MAX_AMOUNT)}`;
  }

  if (!values.date) {
    errors.date = 'Pick a date';
  } else if (
    !/^\d{4}-\d{2}-\d{2}$/.test(values.date) ||
    Number.isNaN(parseISODate(values.date).getTime())
  ) {
    errors.date = 'Enter a valid date';
  } else if (values.date > today) {
    errors.date = "Date can't be in the future";
  } else if (values.date < MIN_DATE) {
    errors.date = 'Date must be in the year 2000 or later';
  }

  if (!values.category) errors.category = 'Choose a category';

  const description = values.description.trim();
  if (!description) errors.description = 'Add a short description';
  else if (description.length < 2) errors.description = 'Description is too short';
  else if (description.length > DESCRIPTION_MAX)
    errors.description = `Keep it under ${DESCRIPTION_MAX} characters`;

  return errors;
}

export function toExpenseInput(values: ExpenseFormValues): ExpenseInput {
  return {
    date: values.date,
    amount: Math.round(Number(normalizeAmount(values.amount)) * 100) / 100,
    category: values.category as Category,
    description: values.description.trim().replace(/\s+/g, ' '),
  };
}
