import type { Content } from '../home/content';

const text = (v: unknown, what: string, max = 200) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) throw new Error(`${what} is empty`);
  if (s.length > max) throw new Error(`${what} is too long (${max} letters at most)`);
  return s;
};

/** Web links only: a "javascript:" one would run on the visitor's page. */
const link = (v: unknown, what: string) => {
  const s = text(v, what, 500);
  if (!/^https?:$/.test(URL.parse(s)?.protocol ?? '')) throw new Error(`${what} must start with https://`);
  return s;
};

/**
 * What came from the browser, checked and cut down to the fields we keep. Throws with a message for
 * the admin page. `names` are the socials that have a logo; each must be there.
 */
export function clean(input: unknown, names: string[]): Content {
  const { projects, socials } = (input ?? {}) as { projects?: unknown; socials?: unknown };
  if (!Array.isArray(projects) || !Array.isArray(socials)) throw new Error('Nothing to save');
  if (!projects.length) throw new Error('Keep at least one project');
  if (projects.length > 30) throw new Error('30 projects at most');

  const seen = new Set<string>();
  return {
    projects: projects.map((p, i) => {
      const name = text(p?.name, `Name of project ${i + 1}`, 60);
      if (seen.has(name)) throw new Error(`Two projects are called ${name}`);
      seen.add(name);
      const image = text(p.image, `Picture of ${name}`, 500);
      // ours in /public, or an uploaded one
      if (!/^\/(?!\/)/.test(image)) link(image, `Picture of ${name}`);
      const stack: unknown[] = Array.isArray(p.stack) ? p.stack.slice(0, 12) : [];
      return {
        name,
        what: text(p.what, `Description of ${name}`),
        stack: stack.map((s) => text(s, `Stack of ${name}`, 40)),
        href: link(p.href, `GitHub link of ${name}`),
        ...(p.live ? { live: link(p.live, `Live link of ${name}`) } : {}),
        image,
      };
    }),
    socials: names.map((name) => {
      const s = socials.find((x) => x?.name === name);
      return { name, handle: text(s?.handle, `${name} handle`, 60), href: link(s?.href, `${name} link`) };
    }),
  };
}
