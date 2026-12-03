import type { Metadata, Viewport } from 'next';
import { Header } from '@/components/layout/Header';
import { Providers } from '@/components/providers/Providers';
import { StorageWarning } from '@/components/ui/StorageWarning';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Tally · Expense Tracker', template: '%s · Tally' },
  description: 'Track, filter and understand your personal spending.',
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        <Providers>
          <Header />
          <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
            <StorageWarning />
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
