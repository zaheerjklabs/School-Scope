import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { SchoolScopeProvider } from '@/context/SchoolScopeContext';

export const metadata: Metadata = {
  title: 'SchoolScope — Government School Visit & Educational Facilities Research',
  description:
    'Interactive educational survey and analytics dashboard for Government Primary Schools in and around Kalaburagi, Karnataka.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <SchoolScopeProvider>
          <ErrorBoundary>
            <AppShell>{children}</AppShell>
          </ErrorBoundary>
        </SchoolScopeProvider>
      </body>
    </html>
  );
}
