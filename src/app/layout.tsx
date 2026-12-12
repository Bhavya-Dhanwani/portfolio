import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { SITE } from '@/features/home/content';
import './globals.css';

/** PP Formula Narrow, for body copy. */
const body = localFont({
  src: './fonts/PPFormula-NarrowSemibold.ttf',
  variable: '--font-body',
  weight: '600',
});

/** PP Formula Extended Bold: wide headline type. */
const wide = localFont({
  src: './fonts/PPFormula-ExtendedBold.ttf',
  variable: '--font-wide',
  weight: '700',
});

export const metadata: Metadata = {
  title: SITE.name,
  description: `${SITE.name}, designer and developer.`,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${body.variable} ${wide.variable}`}>
      <body>{children}</body>
    </html>
  );
}
