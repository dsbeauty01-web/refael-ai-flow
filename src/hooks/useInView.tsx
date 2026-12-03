import { useRef } from 'react';

/** Keep section content visible without scroll-triggered transitions. */
export function useInView(_threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  return { ref, inView: true };
}
