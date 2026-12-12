'use client';

import { useEffect, useRef, useState } from 'react';
import type { Reel } from '../../content';
import styles from '../css/Experience.module.css';

/**
 * One reel: Instagram's own player, cropped to the video, under a cover of ours with its title. The
 * cover moves while hovered if the reel has a preview, and steps aside to show the reel if not. A
 * click goes straight through it to the player: the cover leaves while the reel plays and is back
 * when it is stopped.
 */
export default function ReelCard({ reel }: { reel: Reel }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  // 'back': just stopped, so it stays put even with the mouse still on it
  const [cover, setCover] = useState<'rest' | 'gone' | 'back'>('rest');

  // The player tells this page nothing, but every click on the video plays or stops it, and a click
  // moves the focus into it. So the focus is taken back each time, ready to notice the next click.
  // ponytail: counts clicks, so it cannot see a reel that ends by itself; own video files would
  const ready = useRef(false);
  useEffect(() => {
    const f = frame.current!;
    if (!f.src) {
      f.onload = () => (ready.current = true); // a click before this does nothing in there
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin'); // it can play, but never open Instagram
      f.src = `${reel.href}embed/`;
    }
    let keys = false; // going through the page with the Tab key
    const key = (e: KeyboardEvent) => e.key === 'Tab' && (keys = true);
    const point = () => (keys = false);
    addEventListener('keydown', key);
    addEventListener('pointermove', point);
    addEventListener('pointerdown', point);
    const look = setInterval(() => {
      if (document.activeElement !== f) return;
      if (keys) return setCover('gone'); // not a click: let them stay in there, and see it
      f.blur();
      if (!ready.current) return;
      video.current?.pause();
      setCover((c) => (c === 'gone' ? 'back' : 'gone'));
    }, 100);
    return () => {
      clearInterval(look);
      removeEventListener('keydown', key);
      removeEventListener('pointermove', point);
      removeEventListener('pointerdown', point);
    };
  }, [reel.href]);

  return (
    <li
      className={styles.screen}
      onMouseEnter={() => cover === 'rest' && video.current?.play().catch(() => {})}
      onMouseLeave={() => {
        video.current?.pause();
        setCover((c) => (c === 'back' ? 'rest' : c));
      }}
    >
      <iframe
        ref={frame}
        title={`Reel: ${reel.title}`}
        loading="lazy"
        scrolling="no"
        allow="autoplay; encrypted-media; fullscreen"
      />
      <div className={styles.cover} data-state={cover} data-video={reel.preview ? '' : undefined}>
        {/* the #t makes iPhones show the first frame before it plays */}
        {reel.preview && <video ref={video} src={`${reel.preview}#t=0.001`} muted loop playsInline preload="metadata" aria-hidden="true" />}
        <h4>{reel.title}</h4>
        <p>{reel.text}</p>
      </div>
    </li>
  );
}
