import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import Logo from '@/shared/ui/jsx/Logo';
import { SITE, slugOf, type Project } from '../../content';
import ProjectDock from './ProjectDock';
import Roll from './Roll';
import SmoothScroll from './SmoothScroll';
import Stretch from './Stretch';
import styles from '../css/ProjectPage.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

/** `after` holds its wave back until the name has landed here from the page before. */
function Name({ name, after }: { name: string; after?: number }) {
  return (
    <span className={styles.name} data-name={slugOf(name)} data-text={name} style={{ '--len': name.length } as CSSProperties}>
      <Stretch text={name} after={after} />
    </span>
  );
}

/** The product in use, filling the screen; its screenshot, slowly wandered over, when there is no recording. */
function Film({ p, className }: { p: Project; className: string }) {
  return (
    <div className={`${styles.film} ${className}`} aria-hidden="true">
      {p.video ? (
        <video src={p.video} poster={p.image} data-slug={slugOf(p.name)} muted loop playsInline preload="none" />
      ) : (
        <Image unoptimized draggable={false} src={p.image} alt="" width={1280} height={800} />
      )}
    </div>
  );
}

/** unoptimized: an uploaded one comes from ImageKit, already shrunk */
function Card({ p, alt, first }: { p: Project; alt: string; first?: boolean }) {
  return (
    <div className={first ? styles.card : `${styles.card} ${styles.rising}`}>
      <Image unoptimized priority={first} loading={first ? undefined : 'eager'} draggable={false} data-pic={slugOf(p.name)} src={p.image} alt={alt} width={1280} height={800} />
    </div>
  );
}

/**
 * One project, as one scene. The product plays behind everything and its picture hangs in the middle
 * and stays there, while the name, the story and what is in it go by. At the end the next project's
 * picture rises into the same place and its film opens out from behind it, until the screen looks just
 * like the top of that project's page; scrolling on, or a click, then opens it (ProjectDock.tsx).
 * `data-in` marks what follows the picture in from the page before, in order.
 */
export default function ProjectPage({ projects, i }: { projects: Project[]; i: number }) {
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const more = next !== p;
  const words = p.story?.split(' ') ?? [];

  return (
    <main className={styles.page}>
      <SmoothScroll />
      <ProjectDock slug={slugOf(p.name)} />

      <div className={styles.back}>
        <Film p={p} className={styles.now} />
        {more && <Film p={next} className={styles.then} />}
      </div>
      <div className={styles.front}>
        <Card p={p} alt={`Screenshot of ${p.name}`} first />
        {more && <Card p={next} alt="" />}
      </div>
      <header className={styles.bar}>
        <Link href="/" className={styles.brand} aria-label="Home">
          <Logo size={26} />
          <span>{SITE.name}</span>
        </Link>
        <Link href="/#work" className={styles.all}>
          ← <Roll text="All work" />
        </Link>
      </header>

      <section className={styles.cover}>
        <h1 className={styles.title}>
          <Name name={p.name} after={16} />
        </h1>
        <div className={styles.facts}>
          <p className={styles.kicker} data-in="0">
            Project {pad(i + 1)} / {pad(projects.length)}
            <br />
            {p.stack.join('  /  ')}
          </p>
          <p className={styles.what} data-in="1">
            {p.what}
          </p>
          <p className={styles.links} data-in="2">
            {p.live && (
              <a href={p.live} target="_blank" rel="noopener noreferrer" className={styles.live}>
                <Roll text="Live site" /> ↗
              </a>
            )}
            <a href={p.href} target="_blank" rel="noopener noreferrer" className={styles.code}>
              <Roll text="GitHub" /> ↗
            </a>
          </p>
        </div>
      </section>

      {p.story && (
        <p className={styles.story} data-story>
          {words.map((w, n) => (
            <span key={n} style={{ '--k': n / words.length } as CSSProperties}>
              {w}{' '}
            </span>
          ))}
        </p>
      )}

      {p.points && (
        <ol className={styles.points} aria-label="What is inside">
          {p.points.map((point, n) => {
            const at = point.indexOf(': ');
            return (
              <li key={point} data-point>
                <div>
                  <span className={styles.number}>{n + 1}</span>
                  <h2>{at < 0 ? point : point.slice(0, at)}</h2>
                  {at > 0 && <p>{point.slice(at + 2)}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {more && (
        <section className={styles.next} data-next>
          <Link prefetch href={`/work/${slugOf(next.name)}`} className={styles.cover}>
            <span className={styles.title}>
              <Name name={next.name} />
            </span>
            <span className={styles.hint}>Next project. Keep scrolling</span>
          </Link>
        </section>
      )}
    </main>
  );
}
