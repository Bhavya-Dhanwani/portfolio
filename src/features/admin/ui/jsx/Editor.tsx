'use client';

import { useEffect, useState, useTransition, type ChangeEvent } from 'react';
import type { Content, Project, Social } from '../../../home/content';
import { logout, save, upload } from '../../actions';
import { shrink } from '../../shrink';
import styles from '../css/Admin.module.css';

/** A project as it is typed: the stack in one line, and a key that outlives a rename or a move. */
type Row = Omit<Project, 'stack' | 'live'> & { stack: string; live: string; key: number };

const FIELDS = [
  { id: 'name', label: 'Name', hint: 'Sasta Docker' },
  { id: 'what', label: 'One line about it', hint: 'Docker, rebuilt in Rust.' },
  { id: 'stack', label: 'Stack, with commas', hint: 'Rust, Redis' },
  { id: 'href', label: 'GitHub link', hint: 'https://github.com/...' },
  { id: 'live', label: 'Live link (optional)', hint: 'https://...' },
] as const;

let keys = 0;

/** Everything the admin can change on one page, saved in one go. */
export default function Editor({ saved }: { saved: Content }) {
  const [rows, setRows] = useState<Row[]>(() =>
    saved.projects.map((p) => ({ ...p, stack: p.stack.join(', '), live: p.live ?? '', key: keys++ })),
  );
  const [socials, setSocials] = useState<Social[]>(saved.socials);
  const [dirty, setDirty] = useState(false);
  const [note, setNote] = useState({ text: '', bad: false });
  const [sending, setSending] = useState(-1); // the project whose picture is on its way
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
  const change = (key: number, patch: Partial<Row>) => {
    setRows((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    touched();
  };
  const move = (i: number, by: number) => {
    setRows((all) => {
      const next = [...all];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return next;
    });
    touched();
  };
  const remove = (r: Row) => {
    if (!confirm(`Remove ${r.name || 'this project'}? It leaves the site when you save.`)) return;
    setRows((all) => all.filter((x) => x.key !== r.key));
    touched();
  };
  const add = () => {
    setRows((all) => [...all, { key: keys++, name: '', what: '', stack: '', href: '', live: '', image: '' }]);
    touched();
  };
  const social = (name: string, patch: Partial<Social>) => {
    setSocials((all) => all.map((s) => (s.name === name ? { ...s, ...patch } : s)));
    touched();
  };

  const picture = async (key: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // so the same file can be picked again
    if (!file) return;
    setSending(key);
    try {
      const form = new FormData();
      form.set('file', await shrink(file), 'project.jpg');
      const { url, error } = await upload(form);
      if (url) change(key, { image: url });
      else setNote({ text: error ?? 'The upload failed', bad: true });
    } catch {
      setNote({ text: 'That picture could not be uploaded', bad: true });
    }
    setSending(-1);
  };

  const submit = () =>
    start(async () => {
      const projects = rows.map((r) => ({ ...r, stack: r.stack.split(',').map((s) => s.trim()).filter(Boolean) }));
      const error = await save({ projects, socials }).catch(() => 'Could not reach the server');
      setNote(error ? { text: error, bad: true } : { text: 'Saved. The site is updated.', bad: false });
      if (!error) setDirty(false);
    });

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
                <input type="file" accept="image/*" disabled={sending >= 0} onChange={(e) => picture(r.key, e)} />
              </label>
              <div className={styles.fields}>
                {FIELDS.map((f) => (
                  <label key={f.id}>
                    {f.label}
                    <input
                      value={r[f.id]}
                      placeholder={f.hint}
                      required={f.id !== 'live' && f.id !== 'stack'}
                      type={f.id === 'href' || f.id === 'live' ? 'url' : 'text'}
                      onChange={(e) => change(r.key, { [f.id]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
              <div className={styles.tools}>
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${r.name} up`}>
                  ↑
                </button>
                <button type="button" disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${r.name} down`}>
                  ↓
                </button>
                <button type="button" onClick={() => remove(r)} aria-label={`Remove ${r.name}`}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" onClick={add}>
          Add project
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
