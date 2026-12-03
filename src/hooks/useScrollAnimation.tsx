import { useRef } from 'react';

/** Content is visible immediately; retain the ref API for existing sections. */
export function useScrollAnimation<T extends HTMLElement = HTMLDivElement>() {
  return useRef<T>(null);
}
