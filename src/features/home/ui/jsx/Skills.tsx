'use client';

import { useState, type CSSProperties } from 'react';
import { SKILLS } from '../../content';
import SkillsScene from './SkillsScene';
import styles from '../css/Skills.module.css';

const GROUPS = ['All', ...SKILLS.map((g) => g.group)];
const count = (g: string) => (g === 'All' ? SKILLS.reduce((n, s) => n + s.items.length, 0) : (SKILLS.find((s) => s.group === g)?.items.length ?? 0));

const ALL = { '--n': count('All') } as CSSProperties; // the scene changes it with the group, as it deals the cards

/**
 * Me falling down a glass tube with my skills zigzagging past it. A pill at the bottom opens the
 * groups (frontend, backend, DevOps...), like their work filter; the scene deals the chosen one
 * in. The list is here for screen readers, since the canvas says nothing.
 */
export default function Skills() {
  const [group, setGroup] = useState('All');
  const [open, setOpen] = useState(false);

  return (
    <section id="skills" className={styles.skills} style={ALL} aria-label="Skills">
      <div className={styles.stage}>
        <SkillsScene group={group} />
        <p className={styles.title}>Things I am good at</p>
        <p className={styles.count}>({count(group)})</p>
        <nav className={styles.filters} aria-label="Filter skills">
          {open && (
            <div className={styles.panel}>
              <ul>
                {GROUPS.map((g) => (
                  <li key={g}>
                    <button
                      type="button"
                      aria-pressed={g === group}
                      onClick={() => {
                        setGroup(g);
                        setOpen(false);
                      }}
                    >
                      {g === 'All' ? 'All skills' : g}
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className={styles.close} onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
          )}
          <button type="button" className={styles.toggle} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {group === 'All' ? 'All skills' : group}
            <i aria-hidden />
          </button>
        </nav>
        <ul className={styles.sr}>
          {SKILLS.flatMap((g) => g.items).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
