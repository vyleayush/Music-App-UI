import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { AppStateProvider } from '@/components/providers/theme-provider';
import { AppShell } from '@/components/shell/app-shell';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MusicStream — Liquid Glass Edition',
  description:
    'Modern music streaming web application built with Apple Liquid Glass materials, persistent Web Audio playback, and local library management.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <AppStateProvider>
          <AppShell>{children}</AppShell>
        </AppStateProvider>
      </body>
    </html>
  );
}
