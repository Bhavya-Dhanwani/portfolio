import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { nameOf } from '@/features/home/content';
import { getContent } from '@/features/home/store';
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

export async function generateMetadata(): Promise<Metadata> {
  const { words } = await getContent();
  return { title: nameOf(words), description: words.search };
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${body.variable} ${wide.variable}`}>
      <body>{children}</body>
    </html>
  );
}
