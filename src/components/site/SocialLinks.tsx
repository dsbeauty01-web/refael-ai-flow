import { siFacebook, siInstagram, siYoutube } from 'simple-icons';

/** Refael.ai's own channels. TikTok is added once its handle is confirmed. */
export const SOCIALS = [
  { icon: siFacebook, url: 'https://www.facebook.com/1526328720558603' },
  { icon: siInstagram, url: 'https://www.instagram.com/refael.ai.avatars/' },
  { icon: siYoutube, url: 'https://www.youtube.com/channel/UCP6vE9sQs9B1aEiWzja1Uxw' },
];

/** Official brand marks (simple-icons colours) on white chips, linking to our channels. */
export default function SocialLinks({ size = 'sm', className = '' }: { size?: 'sm' | 'md'; className?: string }) {
  const chip = size === 'sm' ? 'h-9 w-9 p-2' : 'h-12 w-12 p-2.5';
  return (
    <ul className={`flex items-center gap-2.5 ${className}`} dir="ltr">
      {SOCIALS.map(s => (
        <li key={s.icon.slug}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.icon.title}
            className={`flex items-center justify-center rounded-xl bg-white hover:opacity-85 transition-opacity ${chip}`}
          >
            <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className="h-full w-full">
              <path fill={`#${s.icon.hex}`} d={s.icon.path} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
