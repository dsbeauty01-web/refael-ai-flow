import type { ReactNode } from 'react';

/** Small shared building blocks for the Dec 2026 pages (/, /live, /content, /lab, /about). */

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.14em] text-live-a">{children}</p>;
}

export function H2({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <h2 className={`mt-2 text-3xl font-extrabold leading-[1.15] md:text-[2.6rem] ${center ? 'text-center' : ''}`}>
      {children}
    </h2>
  );
}

export function Lead({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <p className={`mt-4 max-w-[60ch] text-lg leading-relaxed text-ink/75 ${center ? 'mx-auto text-center' : ''}`}>
      {children}
    </p>
  );
}

export function Section({ id, children, className = '' }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto max-w-[1120px] scroll-mt-24 px-5 py-16 ${className}`}>
      {children}
    </section>
  );
}

/** The AI disclosure line every page ends with. */
export function Disclosure({ children }: { children: ReactNode }) {
  return <p className="mx-auto mt-8 max-w-[70ch] text-center text-xs leading-relaxed text-ink/45">{children}</p>;
}

/** A visible note for Refael to answer before the page is final. */
export function Question({ children }: { children: ReactNode }) {
  return (
    <span className="ms-2 inline-block rounded-md border border-amber-400/60 bg-amber-400/15 px-2 py-0.5 align-middle text-xs font-bold text-amber-300">
      {children}
    </span>
  );
}
