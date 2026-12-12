// node --test src/features/admin/clean.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clean } from './clean.ts';

const project = { name: ' One ', what: 'A thing', stack: ['Rust'], href: 'https://a.dev', image: '/work/a.webp' };
const good = { projects: [project], socials: [{ name: 'X', handle: '@me', href: 'https://x.com/me' }] };
const bad = (change) => () => clean({ ...good, projects: [{ ...project, ...change }] }, ['X']);

test('keeps only known fields, trimmed', () => {
  const out = clean({ ...good, projects: [{ ...project, live: '', evil: 1 }], more: 1 }, ['X']);
  assert.deepEqual(out, { ...good, projects: [{ ...project, name: 'One' }] });
});

test('refuses what would break or attack the page', () => {
  assert.throws(bad({ href: 'javascript:alert(1)' }), /https/);
  assert.throws(bad({ live: 'javascript:alert(1)' }), /https/);
  assert.throws(bad({ image: '//evil.dev/a.png' }), /https/);
  assert.throws(bad({ name: { $gt: '' } }), /empty/);
  assert.throws(() => clean({ ...good, projects: [] }, ['X']), /at least one/);
  assert.throws(() => clean({ ...good, projects: [project, project] }, ['X']), /Two projects/);
  assert.throws(() => clean({ ...good, projects: [null] }, ['X']), /empty/);
  assert.throws(() => clean(good, ['X', 'GitHub']), /GitHub/);
  assert.throws(() => clean(null, ['X']), /Nothing/);
});
