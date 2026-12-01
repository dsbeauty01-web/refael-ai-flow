import { useRef } from 'react';
import { useAutoplay, useSound, SoundButton } from './autoplay';

/**
 * A short ad clip in a lit frame: lazy (preload none + poster), plays muted only
 * while on screen (shared autoplay budget), tap for sound. Used by /, /stores, /live.
 */
export default function AdVideo({
  src,
  poster,
  label,
  ratio = '9/16',
  prio = 0,
  tag,
  className = '',
}: {
  src: string;
  poster: string;
  label: string;
  ratio?: '9/16' | '16/9' | '4/5' | '1/1';
  prio?: number;
  tag?: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useAutoplay(ref, { prio, threshold: 0.3 });
  const { muted, toggle } = useSound(ref);
  return (
    <div className={`relative ${className}`}>
      <div className="absolute -inset-5 rounded-[34px] stage-glow pointer-events-none" aria-hidden />
      <div
        className="relative overflow-hidden rounded-[24px] border border-ink/15 bg-black shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)]"
        style={{ aspectRatio: ratio }}
      >
        <video
          ref={ref}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={label}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {tag && (
          <span className="absolute top-3 start-3 rounded-md bg-black/70 px-2 py-1 text-[0.72rem] font-bold leading-none text-white border border-white/25">
            {tag}
          </span>
        )}
        <SoundButton muted={muted} onClick={toggle} className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap" />
      </div>
    </div>
  );
}
