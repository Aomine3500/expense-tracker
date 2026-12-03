# Tally — Expense Tracker

A personal expense tracker built with Next.js 14 (App Router), TypeScript and Tailwind CSS. Data is stored in your browser's `localStorage`, so there is no backend and no account.

## Features

- **Add, edit and delete expenses** with date, amount, category and description
- **Form validation**: amount must be > $0, ≤ $1,000,000, with up to 2 decimals; date is required and can't be in the future; category is required; description is 2–100 characters
- **Dashboard**: total spending, this month vs last month, top category, daily average, a 6-month spending bar chart, a category donut (this month or all time) and recent expenses
- **Expenses list**: search (description, category, amount), category filter, date range with presets (This month, Last month, Last 90 days, This year) and sorting by date or amount
- **CSV export** of the currently filtered list (UTF-8 with BOM so it opens cleanly in Excel; protected against spreadsheet formula injection)
- Responsive layout (table on desktop, cards on mobile), loading skeletons, toast notifications, a delete confirmation dialog and keyboard-accessible modals
- Changes sync between open tabs. If storage is blocked or full, the app shows a warning.

## Getting started

Requires Node.js 18.17 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Other scripts: `npm run lint` and `npm run typecheck`.

## Project structure

```
src/
  app/                    routes: / (dashboard), /expenses, error and 404 pages
  components/
    dashboard/            summary cards, charts, recent expenses
    expenses/             form, filters bar, list/table
    layout/               header and navigation
    providers/            expense state (localStorage), toasts, add/edit/delete modals
    ui/                   modal, confirm dialog, badges, skeletons, empty state
  lib/                    types, validation, formatting, analytics, filters, CSV, sample data
```

## Manual test checklist

1. **Empty state**: on first load you'll see "No expenses yet" with *Add expense* and *Load sample data*.
2. **Validation**: click *Add expense* and submit the empty form. You should get errors for amount, category and description. Try `12.345`, `0` and a future date.
3. **Add**: fill in valid values and submit. A success toast appears and the dashboard updates.
4. **Persistence**: reload the page. The expense is still there.
5. **Sample data**: in DevTools, clear `localStorage` (key `tally.expenses.v1`), reload, then click *Load sample data* to get about 6 months of demo expenses.
6. **Dashboard**: hover the bars and donut segments. Toggle *This month / All time* on the category card.
7. **Filters**: on *Expenses*, search for "internet", filter by *Bills*, try the date presets, and set a start date later than the end date to see the warning. Then use *Clear filters*.
8. **Edit**: click the pencil on a row, or any item in *Recent expenses* on the dashboard, change it and save.
9. **Delete**: click the trash icon and confirm.
10. **Export**: click *Export CSV*. The file contains only the rows that are currently filtered.
11. **Mobile**: resize to phone width (or use DevTools device mode). The table becomes cards and the modal opens as a bottom sheet.
