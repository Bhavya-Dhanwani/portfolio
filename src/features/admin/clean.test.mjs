// node --test src/features/admin/clean.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clean } from './clean.ts';

const project = { name: ' One ', what: 'A thing', stack: ['Rust'], href: 'https://a.dev', image: '/work/a.webp' };
const reel = { href: 'https://www.instagram.com/reel/Ab_1-c/', title: 'R', text: 'About' };
const good = { projects: [project], reels: [reel], socials: [{ name: 'X', handle: '@me', href: 'https://x.com/me' }] };
const bad = (change) => () => clean({ ...good, projects: [{ ...project, ...change }] }, ['X']);

test('keeps only known fields, trimmed', () => {
  const out = clean({ ...good, projects: [{ ...project, live: '', evil: 1 }], more: 1 }, ['X']);
  assert.deepEqual(out, { ...good, projects: [{ ...project, name: 'One' }] });
});

test('keeps the story and points when there are any', () => {
  const full = { ...project, name: 'One', story: 'Why', points: ['Fast: very'] };
  assert.deepEqual(clean({ ...good, projects: [full] }, ['X']).projects[0], full);
});

test('reels: any way of copying the link works, anything else does not', () => {
  const one = (change) => clean({ ...good, reels: [{ ...reel, ...change }] }, ['X']).reels[0];
  for (const href of ['https://www.instagram.com/reels/Ab_1-c/?igsh=x', 'https://instagram.com/me/reel/Ab_1-c', 'https://www.instagram.com/p/Ab_1-c/'])
    assert.deepEqual(one({ href }), reel);
  assert.equal(one({ preview: '/reels/a.mp4' }).preview, '/reels/a.mp4');
  assert.throws(() => one({ href: 'https://evil.dev/instagram.com/reel/Ab_1-c/' }), /Instagram reel/);
  assert.throws(() => one({ href: 'https://www.instagram.com/me/' }), /Instagram reel/);
  assert.throws(() => one({ preview: 'javascript:alert(1)' }), /https/);
  assert.throws(() => clean({ ...good, reels: Array(7).fill(reel) }, ['X']), /6 reels/);
});

test('refuses what would break or attack the page', () => {
  assert.throws(bad({ href: 'javascript:alert(1)' }), /https/);
  assert.throws(bad({ live: 'javascript:alert(1)' }), /https/);
  assert.throws(bad({ image: '//evil.dev/a.png' }), /https/);
  assert.throws(bad({ name: { $gt: '' } }), /empty/);
  assert.throws(() => clean({ ...good, projects: [] }, ['X']), /at least one/);
  assert.throws(() => clean({ ...good, projects: [project, project] }, ['X']), /Two projects/);
  assert.throws(() => clean({ ...good, projects: [project, { ...project, name: 'one!' }] }, ['X']), /Two projects/);
  assert.throws(bad({ name: '???' }), /letter/);
  assert.throws(() => clean({ ...good, projects: [null] }, ['X']), /empty/);
  assert.throws(() => clean(good, ['X', 'GitHub']), /GitHub/);
  assert.throws(() => clean(null, ['X']), /Nothing/);
});
