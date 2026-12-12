'use server';

import { refresh, updateTag } from 'next/cache';
import { SOCIALS } from '../home/content';
import { CONTENT_TAG, writeContent } from '../home/store';
import { isAdmin, notReady, signIn, signOut } from './auth';
import { clean } from './clean';

// Anyone can call these, not only the admin page: each one checks who is asking.

const SIGNED_OUT = 'You are signed out. Open this page in a new tab, sign in, then save again here.';
const why = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

export async function login(_: string | undefined, form: FormData) {
  if (await signIn(String(form.get('password') ?? ''))) return refresh() as undefined;
  await new Promise((r) => setTimeout(r, 1000)); // slows guessing down
  return notReady() ?? 'Wrong password';
}

export async function logout() {
  await signOut();
  refresh();
}

/** Saves everything and drops the site's cached copy. Returns what went wrong, if anything. */
export async function save(input: unknown): Promise<string | undefined> {
  if (!(await isAdmin())) return SIGNED_OUT;
  try {
    await writeContent(clean(input, SOCIALS.map((s) => s.name)));
  } catch (e) {
    return why(e);
  }
  updateTag(CONTENT_TAG);
}

/** Puts a screenshot (a JPEG, made by the admin page) on ImageKit. */
// ponytail: a replaced screenshot stays on ImageKit; delete it there by hand if space runs short
export async function upload(form: FormData): Promise<{ url?: string; error?: string }> {
  if (!(await isAdmin())) return { error: SIGNED_OUT };
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key) return { error: 'IMAGEKIT_PRIVATE_KEY is not set' };
  const file = form.get('file');
  if (!(file instanceof File) || file.type !== 'image/jpeg') return { error: 'That is not a picture' };

  const body = new FormData();
  body.set('file', file);
  body.set('fileName', 'project.jpg'); // ImageKit adds its own ending, so none overwrites another
  body.set('folder', '/portfolio');
  try {
    const res = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      headers: { Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}` },
      body,
    });
    const out = await res.json();
    return res.ok ? { url: out.url } : { error: `ImageKit: ${out.message}` };
  } catch (e) {
    return { error: `ImageKit: ${why(e)}` };
  }
}
