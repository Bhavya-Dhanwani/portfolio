import type { Metadata } from 'next';
import { Suspense } from 'react';
import { isAdmin } from '@/features/admin/auth';
import Editor from '@/features/admin/ui/jsx/Editor';
import Login from '@/features/admin/ui/jsx/Login';
import styles from '@/features/admin/ui/css/Admin.module.css';
import { readContent } from '@/features/home/store';

/** Nothing on the site links here, and search engines are told to leave it out. */
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

async function Admin() {
  if (!(await isAdmin())) return <Login />;
  const content = await readContent().catch((e: Error) => e.message);
  return typeof content === 'string' ? <p role="alert">Could not read the database: {content}</p> : <Editor saved={content} />;
}

export default function AdminPage() {
  return (
    <main className={styles.admin}>
      <Suspense>
        <Admin />
      </Suspense>
    </main>
  );
}
