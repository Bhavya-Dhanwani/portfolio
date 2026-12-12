import Image from 'next/image';
import Link from 'next/link';
import Logo from '@/shared/ui/jsx/Logo';
import { PORTRAIT, SITE, TAGLINE } from '../../content';
import HeroPlay from './HeroPlay';
import Ribbon from './Ribbon';
import Roll from './Roll';
import Stretch from './Stretch';
import styles from '../css/HeroFluid.module.css';

const LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#about', label: 'About' },
];

/**
 * The home hero, set like a minimal poster: me blindfolded, looking up, cut out on white; my
 * first and last name either side of me; the line on top; a slowly turning badge in the corner.
 * No entrance animation, and nothing follows the cursor but my name's
 * letters, which stretch towards it. On hover the links' letters roll, the badge whirls and fills, a
 * line draws under the corner note.
 */
export default function HeroFluid() {
  return (
    <section id="top" className={styles.hero}>
      <HeroPlay />
      <header className={styles.top}>
        <Link href="/" className={styles.brand} aria-label="Home">
          <Logo size={26} className={styles.mark} />
          <span className={styles.who}>{SITE.name}</span>
          <em className={styles.role}>Designer &amp; developer</em>
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          <ul className={styles.links}>
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>
                  <Roll text={link.label} />
                </a>
              </li>
            ))}
          </ul>
          <a href="#contact" className={styles.cta} data-pull>
            <Roll text="Contact" />
          </a>
        </nav>
      </header>

      <h1 className={styles.line}>{TAGLINE}.</h1>

      <Ribbon className={styles.ribbon} text="Interfaces • Motion • 3D • Systems • AI" />

      <div className={styles.photo}>
        <Image src={PORTRAIT} alt="Bhavya, blindfolded, looking up" fill sizes="(max-width: 760px) 100vw, 60vw" priority />
      </div>

      <p className={styles.first}>
        <Stretch text={SITE.first} up />
      </p>
      <p className={styles.last}>
        <Stretch text={SITE.last} after={SITE.first.length} />
      </p>

      <svg className={styles.badge} viewBox="0 0 100 100" aria-hidden="true">
        <g className={styles.whirl}>
          <g className={styles.ring}>
            <path id="badge-ring" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" fill="none" />
            <text>
              <textPath href="#badge-ring">Designer • Developer • Portfolio 2026 •</textPath>
            </text>
          </g>
        </g>
        <circle className={styles.dot} cx="50" cy="50" r="20" />
        <path className={styles.plus} d="M50 44v12M44 50h12" strokeWidth="1.5" />
      </svg>

      <p className={styles.corner}>Portfolio ©2026</p>
    </section>
  );
}
