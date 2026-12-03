'use client';

import { useRef, useState, type FormEvent } from 'react';
import { CATEGORY_META } from '@/lib/categories';
import { todayISO } from '@/lib/format';
import { CATEGORIES, type Expense, type ExpenseInput } from '@/lib/types';
import {
  DESCRIPTION_MAX,
  MIN_DATE,
  toExpenseInput,
  validateExpense,
  type ExpenseFormValues,
} from '@/lib/validation';

interface ExpenseFormProps {
  initial?: Expense | null;
  onSubmit: (input: ExpenseInput) => void;
  onCancel: () => void;
}

type Field = keyof ExpenseFormValues;
const FIELD_ORDER: Field[] = ['amount', 'date', 'category', 'description'];

export function ExpenseForm({ initial, onSubmit, onCancel }: ExpenseFormProps) {
  const [values, setValues] = useState<ExpenseFormValues>(() =>
    initial
      ? {
          date: initial.date,
          amount: initial.amount.toFixed(2),
          category: initial.category,
          description: initial.description,
        }
      : { date: todayISO(), amount: '', category: '', description: '' },
  );
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const today = todayISO();
  const errors = validateExpense(values, today);
  const errorFor = (f: Field) => (touched[f] || submitAttempted ? errors[f] : undefined);

  const set = <K extends Field>(field: K, value: ExpenseFormValues[K]) =>
    setValues((prev) => ({ ...prev, [field]: value }));
  const touch = (field: Field) => setTouched((prev) => ({ ...prev, [field]: true }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    const firstInvalid = FIELD_ORDER.find((f) => errors[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[data-field="${firstInvalid}"]`)?.focus();
      return;
    }
    onSubmit(toExpenseInput(values));
  };

  const descLength = values.description.trim().length;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="amount" className="label">
            Amount
          </label>
          <div className="relative mt-1.5">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
              $
            </span>
            <input
              id="amount"
              data-field="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              autoFocus
              placeholder="0.00"
              value={values.amount}
              onChange={(e) => set('amount', e.target.value.replace(/[^\d.,]/g, ''))}
              onBlur={() => {
                touch('amount');
                if (!errors.amount && values.amount) {
                  set('amount', Number(values.amount.replace(/,/g, '')).toFixed(2));
                }
              }}
              aria-invalid={Boolean(errorFor('amount'))}
              aria-describedby={errorFor('amount') ? 'amount-error' : undefined}
              className={`input pl-7 tabular-nums ${errorFor('amount') ? 'input-error' : ''}`}
            />
          </div>
          <FieldError id="amount-error" message={errorFor('amount')} />
        </div>

        <div>
          <label htmlFor="date" className="label">
            Date
          </label>
          <div className="relative mt-1.5">
            <input
              id="date"
              data-field="date"
              type="date"
              min={MIN_DATE}
              max={today}
              value={values.date}
              onChange={(e) => set('date', e.target.value)}
              onBlur={() => touch('date')}
              aria-invalid={Boolean(errorFor('date'))}
              aria-describedby={errorFor('date') ? 'date-error' : undefined}
              className={`input ${errorFor('date') ? 'input-error' : ''}`}
            />
          </div>
          <FieldError id="date-error" message={errorFor('date')} />
        </div>
      </div>

      <fieldset>
        <legend className="label">Category</legend>
        <div
          role="radiogroup"
          aria-describedby={errorFor('category') ? 'category-error' : undefined}
          className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3"
        >
          {CATEGORIES.map((c, i) => {
            const { color, icon: Icon } = CATEGORY_META[c];
            const selected = values.category === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={selected}
                data-field={i === 0 ? 'category' : undefined}
                onClick={() => {
                  set('category', c);
                  touch('category');
                }}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20 ${
                  selected
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: selected ? 'white' : color }}
                  aria-hidden
                />
                <span className="truncate">{c}</span>
              </button>
            );
          })}
        </div>
        <FieldError id="category-error" message={errorFor('category')} />
      </fieldset>

      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="description" className="label">
            Description
          </label>
          <span
            className={`text-xs tabular-nums ${descLength > DESCRIPTION_MAX ? 'text-rose-600' : 'text-slate-400'}`}
          >
            {descLength}/{DESCRIPTION_MAX}
          </span>
        </div>
        <input
          id="description"
          data-field="description"
          type="text"
          placeholder="e.g. Weekly groceries"
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
          onBlur={() => touch('description')}
          aria-invalid={Boolean(errorFor('description'))}
          aria-describedby={errorFor('description') ? 'description-error' : undefined}
          className={`input mt-1.5 ${errorFor('description') ? 'input-error' : ''}`}
        />
        <FieldError id="description-error" message={errorFor('description')} />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {initial ? 'Save changes' : 'Add expense'}
        </button>
      </div>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-rose-600">
      {message}
    </p>
  );
}
