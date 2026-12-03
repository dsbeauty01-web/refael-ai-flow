import { useRef } from 'react';
import { useAutoplay, useSound, SoundButton } from './autoplay';

/** One media frame: captions stay below footage, only Sound is overlaid. */
export default function AdVideo({
  src, poster, label, ratio = '9/16', prio = 0, tag, className = '', silent = false,
}: {
  src: string;
  poster: string;
  label: string;
  ratio?: '9/16' | '16/9' | '4/5' | '1/1';
  prio?: number;
  tag?: string;
  className?: string;
  /** The clip has no audio track: show no Sound button. */
  silent?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useAutoplay(ref, { prio, threshold: 0.3 });
  const { muted, toggle } = useSound(ref);
  return (
    <div className={`relative ${className}`}>
      <div className={`video-frame ${prio === 3 ? 'hero-video' : ''}`} data-ratio={ratio} style={{ aspectRatio: ratio }}>
        <video
          ref={ref}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload={prio === 3 ? 'metadata' : 'none'}
          aria-label={label}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {!silent && <SoundButton muted={muted} onClick={toggle} className="absolute bottom-3 right-3" />}
      </div>
      {tag && <p className="video-caption">{tag}</p>}
    </div>
  );
}
