'use client';

import { useEffect, useState, useTransition, type ChangeEvent, type Dispatch, type SetStateAction } from 'react';
import type { Content, Social } from '../../../home/content';
import { logout, previewOf, save, upload } from '../../actions';
import { clip } from '../../clip';
import { shrink } from '../../shrink';
import styles from '../css/Admin.module.css';

/** A project as it is typed: lists as plain text, and a key that outlives a rename or a move. */
type Row = Record<(typeof FIELDS)[number]['id'] | 'image', string> & { key: number };

const FIELDS = [
  { id: 'name', label: 'Name', hint: 'Sasta Docker' },
  { id: 'what', label: 'One line about it', hint: 'Docker, rebuilt in Rust.' },
  { id: 'story', label: 'Story, for its own page (optional)', hint: 'Why I built it and what it does.', lines: 3 },
  { id: 'points', label: 'Points, one per line (optional)', hint: 'No daemon: Nothing sits in the background.', lines: 6 },
  { id: 'stack', label: 'Stack, with commas', hint: 'Rust, Redis' },
  { id: 'href', label: 'GitHub link', hint: 'https://github.com/...' },
  { id: 'live', label: 'Live link (optional)', hint: 'https://...' },
  { id: 'video', label: 'Link to a screen recording, played behind its page (optional)', hint: 'https://... .mp4' },
] as const;

const REEL_FIELDS = [
  { id: 'href', label: 'Instagram link', hint: 'https://www.instagram.com/reel/...' },
  { id: 'title', label: 'Title', hint: 'Elevators' },
  { id: 'text', label: 'One line about it', hint: 'SCAN, state machines, dispatching' },
] as const;
type ReelRow = Record<(typeof REEL_FIELDS)[number]['id'] | 'preview', string> & { key: number };

/** A whole reel link: its code is 11 letters. */
const codeOf = (href: string) => href.match(/instagram\.com\/.*(?:reels?|p)\/([\w-]{11})/)?.[1];

let keys = 0;

/** Everything the admin can change on one page, saved in one go. */
export default function Editor({ saved }: { saved: Content }) {
  const [rows, setRows] = useState<Row[]>(() =>
    saved.projects.map((p) => ({
      ...p,
      story: p.story ?? '',
      points: p.points?.join('\n') ?? '',
      stack: p.stack.join(', '),
      live: p.live ?? '',
      video: p.video ?? '',
      key: keys++,
    })),
  );
  const [reels, setReels] = useState<ReelRow[]>(() => saved.reels.map((r) => ({ ...r, preview: r.preview ?? '', key: keys++ })));
  const [socials, setSocials] = useState<Social[]>(saved.socials);
  const [dirty, setDirty] = useState(false);
  const [note, setNote] = useState({ text: '', bad: false });
  const [sending, setSending] = useState(-1); // the project or reel whose file is on its way
  const [saving, start] = useTransition();

  // closing the tab with unsaved changes asks first
  useEffect(() => {
    if (!dirty) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', ask);
    return () => removeEventListener('beforeunload', ask);
  }, [dirty]);

  const touched = () => {
    setDirty(true);
    setNote({ text: '', bad: false });
  };
  /** What can be done to a list of cards. */
  const edit = <T extends { key: number }>(set: Dispatch<SetStateAction<T[]>>) => ({
    change(key: number, patch: Partial<T>) {
      set((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r)));
      touched();
    },
    move(i: number, by: number) {
      set((all) => {
        const next = [...all];
        [next[i], next[i + by]] = [next[i + by], next[i]];
        return next;
      });
      touched();
    },
    remove(key: number, name: string) {
      if (!confirm(`Remove ${name}? It leaves the site when you save.`)) return;
      set((all) => all.filter((x) => x.key !== key));
      touched();
    },
    add(row: Omit<T, 'key'>) {
      set((all) => [...all, { ...row, key: keys++ } as T]);
      touched();
    },
  });
  const project = edit(setRows);
  const reel = edit(setReels);
  const social = (name: string, patch: Partial<Social>) => {
    setSocials((all) => all.map((s) => (s.name === name ? { ...s, ...patch } : s)));
    touched();
  };

  /** Sends the picked file, made small by `make`, and hands back where it landed. */
  const send = async (key: number, e: ChangeEvent<HTMLInputElement>, make: (f: File) => Promise<Blob>, then: (url: string) => void) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // so the same file can be picked again
    if (!file) return;
    setSending(key);
    try {
      const form = new FormData();
      form.set('file', await make(file), 'file');
      const { url, error } = await upload(form);
      if (url) then(url);
      else setNote({ text: error ?? 'The upload failed', bad: true });
    } catch {
      setNote({ text: 'That file could not be uploaded', bad: true });
    }
    setSending(-1);
  };

  /** The preview, from the link alone. */
  const make = async (key: number, href: string) => {
    setSending(key);
    const { url, error } = await previewOf(href).catch(() => ({ url: '', error: 'Could not reach the server' }));
    if (url) reel.change(key, { preview: url });
    else setNote({ text: error ?? 'No preview made', bad: true });
    setSending(-1);
  };
  /** A new link makes the old preview wrong, so it makes its own. */
  const relink = (r: ReelRow, href: string) => {
    const fresh = codeOf(href) !== codeOf(r.href);
    reel.change(r.key, fresh ? { href, preview: '' } : { href });
    if (fresh && codeOf(href)) make(r.key, href);
  };

  const submit = () =>
    start(async () => {
      const list = (s: string, by: string) => s.split(by).map((x) => x.trim()).filter(Boolean);
      const projects = rows.map((r) => ({ ...r, stack: list(r.stack, ','), points: list(r.points, '\n') }));
      const error = await save({ projects, reels, socials }).catch(() => 'Could not reach the server');
      setNote(error ? { text: error, bad: true } : { text: 'Saved. The site is updated.', bad: false });
      if (!error) setDirty(false);
    });

  const tools = (list: Pick<typeof project, 'move' | 'remove'>, all: { key: number }[], i: number, name: string) => (
    <div className={styles.tools}>
      <button type="button" disabled={i === 0} onClick={() => list.move(i, -1)} aria-label={`Move ${name} up`}>
        ↑
      </button>
      <button type="button" disabled={i === all.length - 1} onClick={() => list.move(i, 1)} aria-label={`Move ${name} down`}>
        ↓
      </button>
      <button type="button" onClick={() => list.remove(all[i].key, name)} aria-label={`Remove ${name}`}>
        Remove
      </button>
    </div>
  );

  return (
    <form action={submit}>
      {/* nothing can be typed while it saves, so "saved" is always true of what is on screen */}
      <fieldset disabled={saving} className={styles.all}>
        <header className={styles.bar}>
          <h1>Admin</h1>
          <p role="status" className={note.bad ? styles.error : undefined}>
            {note.text || (dirty ? 'Not saved yet' : '')}
          </p>
          <button type="button" onClick={() => logout()}>
            Sign out
          </button>
          <button className={styles.main} disabled={!dirty || sending >= 0}>
            {saving ? 'Saving' : 'Save'}
          </button>
        </header>

        <h2>Projects</h2>
        <ol className={styles.list}>
          {rows.map((r, i) => (
            <li key={r.key} className={styles.card}>
              <label className={styles.picture}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.image && <img src={r.image} alt={`Screenshot of ${r.name}`} />}
                <span>{sending === r.key ? 'Uploading' : r.image ? 'Change picture' : 'Add picture'}</span>
                <input type="file" accept="image/*" disabled={sending >= 0} onChange={(e) => send(r.key, e, shrink, (image) => project.change(r.key, { image }))} />
              </label>
              <div className={styles.fields}>
                {FIELDS.map((f) => (
                  <label key={f.id}>
                    {f.label}
                    {'lines' in f ? (
                      <textarea
                        value={r[f.id]}
                        placeholder={f.hint}
                        rows={f.lines}
                        onChange={(e) => project.change(r.key, { [f.id]: e.target.value })}
                      />
                    ) : (
                      <input
                        value={r[f.id]}
                        placeholder={f.hint}
                        required={!['live', 'stack', 'video'].includes(f.id)}
                        type={f.id === 'href' || f.id === 'live' ? 'url' : 'text'}
                        onChange={(e) => project.change(r.key, { [f.id]: e.target.value })}
                      />
                    )}
                  </label>
                ))}
              </div>
              {tools(project, rows, i, r.name || 'this project')}
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => project.add({ name: '', what: '', story: '', points: '', stack: '', href: '', live: '', video: '', image: '' })}
        >
          Add project
        </button>

        <h2>Reels</h2>
        <p>Paste a link and its preview makes itself: the first 4 seconds, silent, shown on hover. You can also pick a video for it.</p>
        <ol className={styles.list}>
          {reels.map((r, i) => (
            <li key={r.key} className={`${styles.card} ${styles.reel}`}>
              <label className={styles.picture}>
                {r.preview && <video src={r.preview} muted loop autoPlay playsInline />}
                <span>{sending === r.key ? 'Making the preview' : r.preview ? 'Change preview' : 'Add preview'}</span>
                <input
                  type="file"
                  accept="video/*"
                  disabled={sending >= 0}
                  onChange={(e) => send(r.key, e, clip, (preview) => reel.change(r.key, { preview }))}
                />
              </label>
              <div className={styles.fields}>
                {REEL_FIELDS.map((f) => (
                  <label key={f.id}>
                    {f.label}
                    <input
                      value={r[f.id]}
                      placeholder={f.hint}
                      required
                      type={f.id === 'href' ? 'url' : 'text'}
                      readOnly={f.id === 'href' && sending >= 0}
                      onChange={(e) => (f.id === 'href' ? relink(r, e.target.value) : reel.change(r.key, { [f.id]: e.target.value }))}
                    />
                  </label>
                ))}
                {!r.preview && codeOf(r.href) && (
                  <button type="button" disabled={sending >= 0} onClick={() => make(r.key, r.href)}>
                    Make the preview from the link
                  </button>
                )}
              </div>
              {tools(reel, reels, i, r.title || 'this reel')}
            </li>
          ))}
        </ol>
        <button type="button" disabled={reels.length >= 6} onClick={() => reel.add({ href: '', title: '', text: '', preview: '' })}>
          Add reel
        </button>

        <h2>Social links</h2>
        <ul className={styles.list}>
          {socials.map((s) => (
            <li key={s.name} className={styles.social}>
              <h3>{s.name}</h3>
              <label>
                Handle
                <input value={s.handle} required onChange={(e) => social(s.name, { handle: e.target.value })} />
              </label>
              <label>
                Link
                <input type="url" value={s.href} required onChange={(e) => social(s.name, { href: e.target.value })} />
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
    </form>
  );
}
