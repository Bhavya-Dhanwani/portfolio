import { slugOf, type Content } from '../home/content.ts'; // the ending lets node run the test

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

/** Ours in /public, or an uploaded one. */
const file = (v: unknown, what: string) => {
  const s = text(v, what, 500);
  return /^\/(?!\/)/.test(s) ? s : link(s, what);
};

/** However the reel's address was copied, the plain one its player needs. */
const reel = (v: unknown, what: string) => {
  const u = URL.parse(text(v, what, 500));
  const code = /^(www\.)?instagram\.com$/.test(u?.hostname ?? '') && u!.pathname.match(/\/(?:reels?|p)\/([\w-]+)/)?.[1];
  if (!code) throw new Error(`${what} must be an Instagram reel, like https://www.instagram.com/reel/...`);
  return `https://www.instagram.com/reel/${code}/`;
};

/**
 * What came from the browser, checked and cut down to the fields we keep. Throws with a message for
 * the admin page. `names` are the socials that have a logo; each must be there.
 */
export function clean(input: unknown, names: string[]): Content {
  const { projects, reels, socials } = (input ?? {}) as Record<string, unknown>;
  if (!Array.isArray(projects) || !Array.isArray(reels) || !Array.isArray(socials)) throw new Error('Nothing to save');
  if (!projects.length) throw new Error('Keep at least one project');
  if (projects.length > 30) throw new Error('30 projects at most');
  if (reels.length > 6) throw new Error('6 reels at most');

  const seen = new Set<string>();
  return {
    projects: projects.map((p, i) => {
      const name = text(p?.name, `Name of project ${i + 1}`, 60);
      const slug = slugOf(name);
      if (!slug) throw new Error(`${name} needs a letter or a number, for its page's address`);
      if (seen.has(slug)) throw new Error(`Two projects are called ${name}`);
      seen.add(slug);
      const stack: unknown[] = Array.isArray(p.stack) ? p.stack.slice(0, 12) : [];
      const points: unknown[] = Array.isArray(p.points) ? p.points.slice(0, 10) : [];
      return {
        name,
        what: text(p.what, `Description of ${name}`),
        ...(p.story ? { story: text(p.story, `Story of ${name}`, 1200) } : {}),
        ...(points.length ? { points: points.map((s) => text(s, `Points of ${name}`, 300)) } : {}),
        stack: stack.map((s) => text(s, `Stack of ${name}`, 40)),
        href: link(p.href, `GitHub link of ${name}`),
        ...(p.live ? { live: link(p.live, `Live link of ${name}`) } : {}),
        image: file(p.image, `Picture of ${name}`),
        ...(p.video ? { video: file(p.video, `Video of ${name}`) } : {}),
      };
    }),
    reels: reels.map((r, i) => {
      const title = text(r?.title, `Title of reel ${i + 1}`, 60);
      return {
        href: reel(r.href, `Link of ${title}`),
        title,
        text: text(r.text, `Line about ${title}`),
        ...(r.preview ? { preview: file(r.preview, `Preview of ${title}`) } : {}),
      };
    }),
    socials: names.map((name) => {
      const s = socials.find((x) => x?.name === name);
      return { name, handle: text(s?.handle, `${name} handle`, 60), href: link(s?.href, `${name} link`) };
    }),
  };
}
