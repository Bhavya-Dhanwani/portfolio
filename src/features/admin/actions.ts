'use server';

import { refresh, updateTag } from 'next/cache';
import { SOCIALS } from '../home/content';
import { CONTENT_TAG, writeContent } from '../home/store';
import { isAdmin, notReady, signIn, signOut } from './auth';
import { clean } from './clean';
import { videoOf } from './instagram';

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

type Sent = { url?: string; error?: string };

/** Puts a file, or whatever a web link leads to, on ImageKit. */
// ponytail: a replaced file stays on ImageKit; delete it there by hand if space runs short
async function store(file: File | string, name: string): Promise<Sent> {
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key) return { error: 'IMAGEKIT_PRIVATE_KEY is not set' };
  const body = new FormData();
  body.set('file', file);
  body.set('fileName', name); // ImageKit adds its own ending, so none overwrites another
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

/** Keeps a screenshot or a reel's preview (a JPEG or a short clip, made by the admin page). */
export async function upload(form: FormData): Promise<Sent> {
  if (!(await isAdmin())) return { error: SIGNED_OUT };
  const file = form.get('file');
  if (!(file instanceof File)) return { error: 'That is not a file' };
  const name = { 'image/jpeg': 'project.jpg', 'video/mp4': 'reel.mp4', 'video/webm': 'reel.webm' }[file.type];
  return name ? store(file, name) : { error: 'That is not a picture or a clip' };
}

/** Makes a reel's preview from its link alone: ImageKit keeps the video and cuts 4 silent seconds of it. */
export async function previewOf(href: unknown): Promise<Sent> {
  if (!(await isAdmin())) return { error: SIGNED_OUT };
  try {
    const { url, error } = await store(await videoOf(String(href)), 'reel.mp4');
    return url ? { url: `${url}?tr=w-360,h-640,du-4,ac-none` } : { error };
  } catch (e) {
    return { error: `No preview made. ${why(e)}` };
  }
}
