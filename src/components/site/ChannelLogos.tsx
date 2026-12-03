import { siFacebook, siInstagram, siYoutube, siTiktok } from 'simple-icons';
import { useT } from '@/components/refael/i18n';

/**
 * Official brand marks from the simple-icons package, in the brand colours the package lists,
 * unaltered, logos only (no "partner" wording). Each sits on a white chip so every mark
 * (including TikTok black) stays visible on the dark page.
 */
const MARKS = [siFacebook, siInstagram, siYoutube, siTiktok];

export default function ChannelLogos({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { pick } = useT();
  const chip = size === 'sm' ? 'h-9 w-9 p-2' : 'h-12 w-12 p-2.5';
  return (
    <div>
      <p className="text-sm font-semibold text-ink/60">
        {pick('מותאם ללייב מכירות ב', 'Built for live selling on', 'Built for live selling on')}
      </p>
      <ul className="mt-3 flex items-center gap-3" dir="ltr" aria-label="Facebook, Instagram, YouTube, TikTok">
        {MARKS.map(m => (
          <li key={m.slug} className={`flex items-center justify-center rounded-xl bg-white ${chip}`}>
            <svg viewBox="0 0 24 24" role="img" aria-label={m.title} className="h-full w-full">
              <path fill={`#${m.hex}`} d={m.path} />
            </svg>
          </li>
        ))}
      </ul>
      {size === 'md' && (
        <p className="mt-3 max-w-[52ch] text-[0.98rem] leading-relaxed text-ink/70">
          {pick(
            'הגדרה אחת, מותאמת לכל ערוץ: מאונך או מאוזן, קריאת תגובות, קישור קנייה בצ׳אט.',
            'One setup, tuned for each channel: portrait or landscape, comment reading, buy link in chat.',
            'One setup, tuned for each channel: portrait or landscape, comment reading, buy link in chat.'
          )}
        </p>
      )}
      <p className="mt-2 text-xs text-ink/45">
        {pick('*לייב בטיקטוק ובאינסטגרם דורש חשבון זכאי.', '*TikTok and Instagram Live require an eligible account.', '*TikTok and Instagram Live require an eligible account.')}
      </p>
    </div>
  );
}
