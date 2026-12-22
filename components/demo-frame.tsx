import { useEffect, useRef, type RefObject } from 'react';
import { ExternalIcon } from './icons';
import s from './demo-frame.module.css';

// The box that each project's live-demo preview sits in: the whole box links to the
// demo, with a legend along the top and a status line and "Open live demo" along the
// bottom. The animation inside is decorative, so the link is named by `label` alone.

export type LegendItem = { label: string; swatch: string };

export function DemoFrame({
  ref,
  href,
  label,
  legend,
  aside,
  status,
  children,
}: {
  ref?: RefObject<HTMLAnchorElement | null>;
  href: string;
  label: string;
  legend: LegendItem[];
  aside?: React.ReactNode;
  status: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <a
      ref={ref}
      className={s.frame}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      <div className={s.body} aria-hidden="true" translate="no">
        <div className={s.top}>
          <ul className={s.legend} role="list">
            {legend.map((item) => (
              <li key={item.label}>
                <span className={`${s.swatch} ${item.swatch}`} />
                {item.label}
              </li>
            ))}
          </ul>
          {aside ? <span className={s.aside}>{aside}</span> : null}
        </div>
        {children}
      </div>

      <div className={s.caption} aria-hidden="true">
        <code className={s.status} translate="no">
          {status}
        </code>
        <span className={s.open}>
          Open live demo
          <ExternalIcon />
        </span>
      </div>
    </a>
  );
}

// Calls `tick` every `ms` while `ref` is on screen and the tab is visible. Under
// reduced motion it never runs, so the preview stays on its first frame.
export function useVisibleInterval(
  ref: RefObject<HTMLElement | null>,
  tick: () => void,
  ms: number,
) {
  const latest = useRef(tick);
  useEffect(() => {
    latest.current = tick;
  });

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;

    let timer = 0;
    let onScreen = false;
    const sync = () => {
      const run = onScreen && !document.hidden;
      if (run && !timer) {
        timer = window.setInterval(() => latest.current(), ms);
      } else if (!run && timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.clearInterval(timer);
    };
  }, [ref, ms]);
}
