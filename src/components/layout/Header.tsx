'use client';

import { LayoutDashboard, ListOrdered, Plus, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useExpenseActions } from '@/components/providers/ExpenseActionsProvider';

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/expenses', label: 'Expenses', icon: ListOrdered },
];

export function Header() {
  const pathname = usePathname();
  const { openCreate } = useExpenseActions();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Wallet className="h-4 w-4" aria-hidden />
          </span>
          <span className="hidden text-[15px] tracking-tight sm:inline">Tally</span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Main">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>

        <button type="button" onClick={openCreate} className="btn btn-primary ml-auto">
          <Plus className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Add expense</span>
          <span className="sr-only sm:hidden">Add expense</span>
        </button>
      </div>
    </header>
  );
}
