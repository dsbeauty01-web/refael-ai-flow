import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowDown,
  Check,
  Clapperboard,
  Clock,
  FileText,
  GraduationCap,
  ImagePlus,
  ShoppingBag,
  CameraOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import { Disclosure } from '@/components/site/kit';
import { useSeo } from '@/components/site/Seo';
import { WhatsAppGlyph } from '@/components/site/icons';
import { reducedMotion } from '@/components/site/autoplay';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { WHATSAPP_URL } from '@/config/avatars';
import { trackWhatsAppClick } from '@/lib/analytics';
import { useT } from '@/components/refael/i18n';

/* ------------------------------------------------------------------ data */

const DIR = '/videos/presenters';
const waHref = (text: string) => `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`;

type Language = 'he' | 'en';
type Localized = Record<Language, string>;
const t = (he: string, en: string): Localized => ({ he, en });

const clipSrc = (id: string) => `${DIR}/${id}_9x16.mp4`;
const posterSrc = (id: string) => `${DIR}/${id}_poster.jpg`;

/** Prices (USD). Brief PAGE-v2-content-redesign-2026-12-08, section 1. */
export const CONTENT_PRICES = {
  tryIt: { usd: 10, minutes: 10 },
  creator: { usd: 49, minutes: 60 },
  year: { usd: 149, minutes: 240 },
  bulkPerHourUsd: 30,
  competitorPerHourUsd: 58, // HeyGen Avatar 6 Turbo, public price page, Dec 2026
} as const;

/**
 * A year of content: videos per week x length x 52 weeks.
 * Under 1 h: $10 per 10 min. 1 to 4 h: $49 per hour. 4 h and up: the $149 / 4 h rate (about $37 per hour).
 * A smaller amount never costs more than the next plan up.
 */
export function yearQuote(perWeek: number, lengthSec: number) {
  const minutes = (perWeek * lengthSec * 52) / 60;
  const hours = minutes / 60;
  const { tryIt, creator, year, competitorPerHourUsd } = CONTENT_PRICES;
  let ours: number;
  if (hours >= 4) ours = hours * (year.usd / 4);
  else if (hours >= 1) ours = Math.min(hours * creator.usd, year.usd);
  else ours = Math.min(minutes * (tryIt.usd / tryIt.minutes), creator.usd);
  return {
    minutes: Math.round(minutes),
    hours,
    ours: Math.round(ours),
    competitor: Math.round(hours * competitorPerHourUsd),
  };
}

const WALL = [
  { id: 'presenter_hr_en', label: t('עומד ומציג', 'Stands and acts'), alt: t('מגיש AI עומד במשרד ומדבר עם תנועות ידיים.', 'AI presenter standing in an office, talking with hand gestures.') },
  { id: 'presenter_course_en', label: t('שולחן אולפן', 'Studio desk'), alt: t('מגישת AI יושבת ליד שולחן באולפן ומדברת.', 'AI presenter seated at a studio desk, talking.') },
  { id: 'presenter_clinic_en', label: t('קלוז אפ', 'Close-up'), alt: t('מגישת AI בצילום קרוב מדברת למצלמה.', 'AI presenter in a close shot, talking to camera.') },
];

const CHARACTERS = [
  { key: 'hr', clip: 'presenter_hr_en', name: t('עומד', 'Standing'), alt: t('מגיש AI במשרד, בגוף מלא', 'AI presenter in an office, full body') },
  { key: 'course', clip: 'presenter_course_en', name: t('אולפן', 'Studio'), alt: t('מגישת AI ליד שולחן באולפן', 'AI presenter at a studio desk') },
  { key: 'clinic', clip: 'presenter_clinic_en', name: t('קבלה', 'Front desk'), alt: t('מגישת AI בקבלה של מרפאה', 'AI presenter at a clinic front desk') },
  { key: 'shop', clip: 'presenter_shop_en', name: t('בוטיק', 'Boutique'), alt: t('מגישת AI בבוטיק אופנה', 'AI presenter in a fashion boutique') },
];

type Tile = { ids: string[]; label: Localized; line: Localized; alt: Localized; zoom?: { scale: number; origin: string } };
const TILES: Tile[] = [
  { ids: ['presenter_hr_en'], label: t('עומד ומשחק', 'Stands and acts'), line: t('גוף מלא, מחוות אמיתיות.', 'Full body, real gestures.'), alt: t('מגיש AI בגוף מלא מדבר ומזיז ידיים.', 'Full-body AI presenter talking and moving his hands.') },
  { ids: ['presenter_course_en'], label: t('שולחן אולפן', 'Studio desk'), line: t('יושבת, מהמותניים ומעלה.', 'Seated, waist-up.'), alt: t('מגישת AI יושבת באולפן ומסבירה.', 'Seated AI presenter explaining in a studio.') },
  { ids: ['presenter_shop_en'], label: t('קלוז אפ', 'Close-up'), line: t('פנים קרובות, כל הבעה נראית.', 'Close on the face, every expression shows.'), alt: t('מגישת AI בצילום קרוב.', 'AI presenter in a close-up shot.'), zoom: { scale: 1.45, origin: '50% 18%' } },
  { ids: ['presenter_clinic_en', 'presenter_clinic_he'], label: t('שתי שפות', 'Two languages'), line: t('אותה מגישה, אנגלית ואז עברית.', 'Same presenter, English then Hebrew.'), alt: t('אותה מגישת AI מדברת באנגלית ואז בעברית.', 'The same AI presenter speaks English, then Hebrew.') },
];

type Plan = { key: string; wa: string; name: Localized; price: Localized; unit: Localized; what: Localized; example: Localized; perHour: Localized; featured?: boolean };
const PLANS: Plan[] = [
  {
    key: 'try', wa: 'AVATAR Try it', name: t('נסו', 'Try it'), price: t('$10', '$10'), unit: t('תשלום אחד', 'one payment'),
    what: t('10 דקות של וידאו מוכן', '10 minutes of finished video'),
    example: t('למשל 10 סרטונים קצרים של דקה', 'e.g. 10 shorts of 1 min'),
    perHour: t('$60 לשעה', '$60 per hour'),
  },
  {
    key: 'creator', wa: 'AVATAR Creator', name: t('יוצר', 'Creator'), price: t('$49', '$49'), unit: t('תשלום אחד', 'one payment'),
    what: t('שעה של וידאו מוכן', '1 hour of finished video'),
    example: t('2 סרטונים קצרים בשבוע, חצי שנה', '2 shorts a week for 6 months'),
    perHour: t('$49 לשעה', '$49 per hour'),
  },
  {
    key: 'year', wa: 'AVATAR A year of content', name: t('שנה של תוכן', 'A year of content'), price: t('$149', '$149'), unit: t('תשלום אחד', 'one payment'),
    what: t('4 שעות של וידאו מוכן', '4 hours of finished video'),
    example: t('סרטון של דקה כל יום חול, שנה שלמה (כ-240 סרטונים)', 'A 1-min short every weekday for a year (~240 shorts)'),
    perHour: t('כ-$37 לשעה', 'about $37 per hour'),
    featured: true,
  },
  {
    key: 'bulk', wa: 'AVATAR Brand bulk', name: t('מותג / כמויות', 'Brand / bulk'), price: t('$30', '$30'), unit: t('לשעה, החל מ-', 'per hour, from'),
    what: t('10 שעות ומעלה', '10+ hours'),
    example: t('קורסים, קטלוגים, סדרות', 'Courses, catalogs, series'),
    perHour: t('החל מ-$30 לשעה', 'from $30 per hour'),
  },
];

const PLAN_INCLUDES = [
  t('אנחנו עושים הכול: ליטוש תסריט, הפקה, כתוביות', 'Done for you: script polish, render, subtitles'),
  t('סבב תיקונים אחד', '1 round of fixes'),
  t('אנגלית או עברית', 'English or Hebrew'),
  t('בלי מנוי חודשי', 'No monthly subscription'),
];

const LENGTHS = [
  { sec: 30, label: t('30 שנ׳', '30 s') },
  { sec: 60, label: t('דקה', '1 min') },
  { sec: 180, label: t('3 דק׳', '3 min') },
];

const COMPARE_COLS: { name: Localized; ours?: boolean }[] = [
  { name: t('Refael.ai', 'Refael.ai'), ours: true },
  { name: t('HeyGen Avatar 6 Turbo', 'HeyGen Avatar 6 Turbo') },
  { name: t('HeyGen Avatar 6 Pro', 'HeyGen Avatar 6 Pro') },
  { name: t('Synthesia *', 'Synthesia *') },
  { name: t('Kling Avatar API', 'Kling Avatar API') },
  { name: t('OmniHuman API', 'OmniHuman API') },
];

const COMPARE_ROWS: { label: Localized; values: Localized[] }[] = [
  {
    label: t('שעה של וידאו', '1 hour of video'),
    values: [t('החל מ-$30', 'from $30'), t('כ-$58', '~$58'), t('כ-$120', '~$120'), t('כ-$89', '~$89'), t('כ-$202', '~$202'), t('כ-$576', '~$576')],
  },
  {
    label: t('עושים בשבילכם', 'Done for you'),
    values: [t('כן', 'Yes'), t('לא', 'No'), t('לא', 'No'), t('לא', 'No'), t('לא (למפתחים)', 'No (developers)'), t('לא (למפתחים)', 'No (developers)')],
  },
  {
    label: t('גוף מלא שמשחק', 'Full body that acts'),
    values: [t('כן', 'Yes'), t('כן', 'Yes'), t('כן', 'Yes'), t('מוגבל', 'Limited'), t('חלקית', 'Partly'), t('כן', 'Yes')],
  },
  {
    label: t('מנוי', 'Subscription'),
    values: [t('לא', 'No'), t('כן', 'Yes'), t('כן', 'Yes'), t('כן', 'Yes'), t('תשלום לפי שימוש', 'Pay per use'), t('תשלום לפי שימוש', 'Pay per use')],
  },
];

const STEPS = [
  { icon: FileText, title: t('שולחים תסריט', 'Send a script'), line: t('או רק רעיון, ואנחנו מלטשים אותו.', 'Or just an idea. We polish it.') },
  { icon: ImagePlus, title: t('בוחרים מגיש או שולחים תמונה', 'Pick a presenter or send a photo'), line: t('תמונה אחת ברורה שלכם, או אחד מהמגישים שלנו.', 'One clear photo of you, or one of ours.') },
  { icon: Clock, title: t('מקבלים סרטונים תוך 48 שעות', 'Get your videos in 48 h'), line: t('קבצי MP4 מוכנים לפרסום, עם כתוביות.', 'Ready-to-post MP4 files with subtitles.') },
];

const AUDIENCE = [
  { icon: Clapperboard, label: t('יוצרים ו-UGC', 'Creators and UGC') },
  { icon: GraduationCap, label: t('מאמנים וקורסים', 'Coaches and courses') },
  { icon: ShoppingBag, label: t('חנויות ומותגים', 'Shops and brands') },
  { icon: CameraOff, label: t('ביישנים מול מצלמה? מושלם.', 'Camera shy? Perfect.') },
];

const FAQS = [
  { q: t('$10 זה אמיתי?', 'Is $10 real?'), a: t('כן. 10 דקות של וידאו מוכן, למשל 10 סרטונים קצרים של דקה.', 'Yes. 10 minutes of finished video, for example 10 shorts of 1 minute.') },
  { q: t('המגיש יכול להיות אני?', 'Can it be me?'), a: t('כן, מתמונה אחת ברורה שלכם, שהזכויות עליה שלכם.', 'Yes, from one clear photo of you that you own.') },
  { q: t('באילו שפות?', 'Which languages?'), a: t('אנגלית ועברית.', 'English and Hebrew.') },
  { q: t('כמה מהר?', 'How fast?'), a: t('הסרטונים הראשונים תוך 48 שעות.', 'First videos within 48 hours.') },
  { q: t('זה מסומן כ-AI?', 'Is it labelled as AI?'), a: t('כן, תמיד.', 'Yes, always.') },
  { q: t('יש מנוי?', 'Is there a subscription?'), a: t('לא. משלמים פעם אחת על החבילה.', 'No. You pay once for the plan.') },
  { q: t('ואם לא אהבתי?', "What if I don't like it?"), a: t('לא אהבתם את הסרטון הראשון? לא משלמים.', "Don't like your first video? Don't pay.") },
];

const SECTIONS = [
  { href: '#magic', he: 'תמונה לסרטון', en: 'Photo to video', th: 'Photo to video' },
  { href: '#pricing', he: 'מחירים', en: 'Pricing', th: 'Pricing' },
  { href: '#compare', he: 'השוואה', en: 'Compare', th: 'Compare' },
  { href: '#faq', he: 'שאלות', en: 'FAQ', th: 'FAQ' },
];

/* ------------------------------------------------------------------ helpers */

/** Play while on screen, pause when off. Reduced motion: poster only. */
function useInViewPlay(ref: React.RefObject<HTMLVideoElement>) {
  useEffect(() => {
    const v = ref.current;
    if (!v || reducedMotion() || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.2 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [ref]);
}

/** Fade and lift sections in as they scroll into view. */
function useReveal(key: string) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [key]);
}

/** Only one clip speaks at a time. */
function muteOthers(except: HTMLVideoElement) {
  document.querySelectorAll<HTMLVideoElement>('video[data-cin]').forEach(v => { if (v !== except) v.muted = true; });
}

function WaCta({ text, label, source, variant = 'gold', className = '' }: { text: string; label: string; source: string; variant?: 'gold' | 'ghost'; className?: string }) {
  const base = 'inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-center text-[1.05rem] font-semibold transition';
  const look = variant === 'gold'
    ? 'bg-primary text-primary-foreground hover:bg-primary-hover'
    : 'border border-primary/40 text-primary hover:bg-primary/10';
  return (
    <a href={waHref(text)} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(source)} className={`${base} ${look} ${className}`}>
      <WhatsAppGlyph className="h-5 w-5 shrink-0" />
      {label}
    </a>
  );
}

/** A muted autoplay loop. Tap = sound on (and every other clip goes quiet). */
function LoopVideo({
  ids, alt, className = '', eager = false, zoom, badge, showSoundHint = true,
}: {
  ids: string[];
  alt: string;
  className?: string;
  eager?: boolean;
  zoom?: { scale: number; origin: string };
  badge?: (index: number) => string | null;
  showSoundHint?: boolean;
}) {
  const { pick } = useT();
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [index, setIndex] = useState(0);
  useInViewPlay(ref);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const sync = () => setMuted(v.muted);
    v.addEventListener('volumechange', sync);
    return () => v.removeEventListener('volumechange', sync);
  }, []);
  const multi = ids.length > 1;
  const onEnded = () => {
    if (!multi) return;
    setIndex(i => (i + 1) % ids.length);
  };
  useEffect(() => {
    const v = ref.current;
    if (!v || !multi) return;
    v.load();
    if (!reducedMotion()) v.play().catch(() => {});
  }, [index, multi]);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.muted) { muteOthers(v); v.muted = false; v.currentTime = 0; v.play().catch(() => {}); }
    else v.muted = true;
  };
  const tag = badge?.(index);
  const zoomStyle: CSSProperties | undefined = zoom ? { transform: `scale(${zoom.scale})`, transformOrigin: zoom.origin } : undefined;
  return (
    <div className={`relative w-full overflow-hidden rounded-[22px] border border-border bg-card ${className}`} style={{ aspectRatio: '9 / 16' }}>
      <video
        ref={ref}
        data-cin
        src={clipSrc(ids[index])}
        poster={posterSrc(ids[index])}
        muted
        loop={!multi}
        playsInline
        autoPlay={eager && !reducedMotion()}
        preload={eager ? 'metadata' : 'none'}
        onEnded={onEnded}
        aria-hidden
        className="absolute inset-0 h-full w-full rounded-none object-cover"
        style={zoomStyle}
      />
      <span className="cin-shade pointer-events-none absolute inset-x-0 bottom-0 h-1/4" />
      {tag && (
        <span className="absolute start-2.5 top-2.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white">{tag}</span>
      )}
      {showSoundHint && (
        <span className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1.5 text-[12px] font-semibold text-white">
          {muted ? <VolumeX className="h-3.5 w-3.5" aria-hidden /> : <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden />}
          <span className="hidden sm:inline">{muted ? pick('הקישו לקול', 'Tap for sound') : pick('קול פועל', 'Sound on')}</span>
        </span>
      )}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={!muted}
        aria-label={`${alt} ${muted ? pick('הקישו להפעלת קול.', 'Tap for sound.') : pick('הקישו להשתקה.', 'Tap to mute.')}`}
        className="absolute inset-0 h-full w-full cursor-pointer rounded-[22px]"
      />
    </div>
  );
}

function Caption({ className = '' }: { className?: string }) {
  const { pick } = useT();
  return <p className={`text-[13px] leading-snug text-muted-foreground ${className}`}>{pick('מגיש AI. תסריט לדוגמה.', 'AI presenter. Example script.')}</p>;
}

function SectionHead({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <div className="mx-auto max-w-[760px] text-center">
      {eyebrow && <p className="text-sm font-semibold text-primary">{eyebrow}</p>}
      <h2 className="mt-2 text-[2rem] leading-[1.1] md:text-[3rem]">{title}</h2>
      {lead && <p className="mx-auto mt-4 max-w-[56ch] text-lg leading-relaxed text-muted-foreground">{lead}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ before / after */

function BeforeAfter({ L }: { L: Language }) {
  const { pick, isHebrew } = useT();
  const [who, setWho] = useState(CHARACTERS[0]);
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const dragging = useRef(false);
  useInViewPlay(vid);

  const fromPointer = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const f = isHebrew ? (r.right - clientX) / r.width : (clientX - r.left) / r.width;
    setPos(Math.max(0, Math.min(100, f * 100)));
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e.clientX); };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => { if (dragging.current) fromPointer(e.clientX); };
  const up = () => { dragging.current = false; };

  // The photo covers the start side (left in English, right in Hebrew).
  const clip = isHebrew ? `inset(0 0 0 ${100 - pos}%)` : `inset(0 ${100 - pos}% 0 0)`;

  return (
    <div className="mx-auto flex max-w-[980px] flex-col items-center gap-8 md:flex-row md:items-center md:gap-14">
      <div className="w-full max-w-[340px] shrink-0">
        <div
          ref={box}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="relative w-full cursor-ew-resize select-none overflow-hidden rounded-[26px] border border-border bg-card"
          style={{ aspectRatio: '9 / 16', touchAction: 'pan-y' }}
        >
          <video
            key={who.clip}
            ref={vid}
            data-cin
            src={clipSrc(who.clip)}
            poster={posterSrc(who.clip)}
            muted
            loop
            playsInline
            preload="none"
            aria-label={`${who.alt[L]}, ${pick('מדבר', 'talking')}`}
            className="absolute inset-0 h-full w-full rounded-none object-cover"
          />
          <img
            src={`${DIR}/presenter_${who.key}_photo.jpg`}
            alt={`${who.alt[L]}, ${pick('תמונה', 'photo')}`}
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ clipPath: clip }}
          />
          <span className="pointer-events-none absolute top-3 start-3 rounded-full bg-black/65 px-2.5 py-1 text-[12px] font-bold text-white">{pick('תמונה', 'Photo')}</span>
          <span className="pointer-events-none absolute top-3 end-3 rounded-full bg-primary px-2.5 py-1 text-[12px] font-bold text-primary-foreground">{pick('סרטון', 'Video')}</span>
          <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary rtl:translate-x-1/2" style={{ insetInlineStart: `${pos}%` }}>
            <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-primary bg-background text-primary text-lg font-bold">
              ⇆
            </span>
          </div>
        </div>
        <label className="sr-only" htmlFor="ba-range">{pick('גררו כדי לחשוף', 'Drag to reveal')}</label>
        <input id="ba-range" type="range" min={0} max={100} value={Math.round(pos)} onChange={e => setPos(Number(e.target.value))} className="sr-only" />
        <Caption className="mt-2 text-center" />
      </div>

      <div className="w-full text-center md:text-start">
        <p className="text-sm font-semibold text-primary">{pick('גררו את הידית', 'Drag the handle')}</p>
        <h2 className="mt-2 text-[2rem] leading-[1.1] md:text-[3rem]">{pick('תמונה אחת נכנסת. מגיש יוצא.', 'One photo in. A presenter out.')}</h2>
        <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-muted-foreground md:max-w-none">
          {pick('שלחו תמונה אחת שלכם, או בחרו אחד מהמגישים שלנו.', 'Send one photo of yourself, or pick one of our presenters.')}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start" role="group" aria-label={pick('בחרו מגיש', 'Pick a presenter')}>
          {CHARACTERS.map(c => (
            <button
              key={c.key}
              type="button"
              onClick={() => { setWho(c); setPos(50); }}
              aria-pressed={who.key === c.key}
              className={`flex flex-col items-center gap-1.5 rounded-2xl p-1.5 transition ${who.key === c.key ? 'bg-primary/15' : 'hover:bg-card'}`}
            >
              <img src={`${DIR}/presenter_${c.key}_photo.jpg`} alt="" loading="lazy" className={`h-16 w-16 rounded-full object-cover object-top border-2 ${who.key === c.key ? 'border-primary' : 'border-border'}`} />
              <span className="text-[13px] font-semibold">{c.name[L]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ calculator */

function Calculator({ L }: { L: Language }) {
  const { pick } = useT();
  const [perWeek, setPerWeek] = useState(5);
  const [len, setLen] = useState(60);
  const q = yearQuote(perWeek, len);
  const amount = q.hours < 1
    ? pick(`${q.minutes} דקות`, `${q.minutes} minutes`)
    : pick(`${q.hours.toFixed(1)} שעות`, `${q.hours.toFixed(1)} hours`);
  const fmt = (n: number) => `$${n.toLocaleString('en-US')}`;

  return (
    <div className="rounded-[28px] border border-border bg-card p-5 md:p-8">
      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="calc-week" className="font-semibold">{pick('סרטונים בשבוע', 'Videos per week')}</label>
            <output htmlFor="calc-week" className="text-2xl font-bold text-primary" data-testid="calc-week">{perWeek}</output>
          </div>
          <input
            id="calc-week"
            type="range"
            min={1}
            max={7}
            step={1}
            value={perWeek}
            onChange={e => setPerWeek(Number(e.target.value))}
            className="cin-range mt-4 w-full"
          />
          <div className="mt-1 flex justify-between text-xs text-muted-foreground" aria-hidden>
            {[1, 2, 3, 4, 5, 6, 7].map(n => <span key={n}>{n}</span>)}
          </div>

          <p className="mt-7 font-semibold" id="calc-len">{pick('אורך', 'Length')}</p>
          <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="calc-len">
            {LENGTHS.map(l => (
              <button
                key={l.sec}
                type="button"
                role="radio"
                aria-checked={len === l.sec}
                data-len={l.sec}
                onClick={() => setLen(l.sec)}
                className={`min-h-[48px] rounded-xl border text-[15px] font-semibold transition ${len === l.sec ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary/50'}`}
              >
                {l.label[L]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-[22px] bg-background/60 p-5 md:p-6" aria-live="polite">
          <p className="text-muted-foreground">{pick('השנה שלכם בתוכן:', 'Your year of content:')}</p>
          <p className="mt-1 text-xl font-semibold" data-testid="calc-amount">{amount}</p>
          <p className="mt-4 text-sm text-muted-foreground">{pick('אצלנו, מוכן בשבילכם', 'With us, done for you')}</p>
          <p className="text-[3rem] font-bold leading-none text-primary md:text-[3.6rem]" data-testid="calc-ours">{fmt(q.ours)}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            <span data-testid="calc-competitor" className="font-semibold text-foreground">≈ {fmt(q.competitor)}</span>{' '}
            {pick('ב-HeyGen Avatar 6 Turbo, ואת הסרטונים הייתם מכינים בעצמכם.', "on HeyGen Avatar 6 Turbo, and you'd make them yourself.")}
          </p>
          {q.hours >= 10 && (
            <p className="mt-3 text-sm text-primary">{pick('10 שעות ומעלה? דברו איתנו על מחיר כמויות, החל מ-$30 לשעה.', '10+ hours? Ask for bulk pricing, from $30 per hour.')}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

const Content = () => {
  const { isHebrew, pick, language } = useT();
  const L: Language = isHebrew ? 'he' : 'en';
  useSeo({ path: '/content' });
  useReveal(language);

  const trust = [
    pick('בלי מנוי', 'No subscription'),
    pick('אנחנו עושים הכול', 'Done for you'),
    pick('הסרטון הראשון חינם', 'First video free'),
    pick('לא אהבתם? לא משלמים', "Don't like it, don't pay"),
  ];

  return (
    <SiteLayout sections={SECTIONS} whatsappMessage="AVATAR" className="theme-cinema">
      {/* A. Hero */}
      <section className="cin-hero relative overflow-hidden">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 pb-16 pt-24 sm:px-5 md:grid-cols-[1.05fr_1fr] md:gap-12 md:pb-24 md:pt-32">
          <div className="order-2 text-center md:order-1 md:text-start">
            <p className="text-sm font-semibold text-primary">{pick('מגישי AI לתוכן וידאו', 'AI presenters for video content')}</p>
            <h1 className="mt-3 text-[2.4rem] leading-[1.04] sm:text-[2.6rem] md:text-[3.6rem] lg:text-[4.4rem]">
              {pick('מגיש AI משלכם.', 'Your AI presenter.')}{' '}
              <span className="text-primary">
                {pick('סרטונים', 'Videos')} <span className="whitespace-nowrap">{pick('החל מ-$10.', 'from $10.')}</span>
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-[46ch] text-lg leading-relaxed text-muted-foreground md:mx-0 md:text-xl">
              {pick(
                'שלחו תסריט. קבלו סרטונים מוכנים שבהם המגיש שלכם עומד, זז ומדבר כמו אדם אמיתי. בלי מצלמה. בלי עריכה. באנגלית או בעברית.',
                'Send a script. Get finished videos where your presenter stands, moves and talks like a real person. No camera. No editing. English or Hebrew.'
              )}
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center md:justify-start">
              <WaCta text="AVATAR" label={pick('קבלו דוגמה חינם בוואטסאפ', 'Get a free sample on WhatsApp')} source="content_hero" />
              <a href="#pricing" className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-border px-7 py-3.5 text-[1.05rem] font-semibold transition hover:border-primary/50">
                {pick('למחירים', 'See the prices')}
                <ArrowDown className="h-4 w-4" aria-hidden />
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[14px] text-muted-foreground md:justify-start">
              {trust.map(item => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="order-1 md:order-2">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {WALL.map((w, i) => (
                <div key={w.id} className={i === 1 ? 'translate-y-5 md:translate-y-8' : ''}>
                  <LoopVideo ids={[w.id]} alt={w.alt[L]} eager showSoundHint={i === 1} />
                  <p className="mt-2 text-center text-[12px] font-semibold text-muted-foreground sm:text-[13px]">{w.label[L]}</p>
                </div>
              ))}
            </div>
            <Caption className="mt-8 text-center md:mt-10" />
          </div>
        </div>
      </section>

      {/* B. Photo in, presenter out */}
      <section id="magic" data-reveal className="cin-reveal mx-auto max-w-[1200px] scroll-mt-24 px-4 py-16 sm:px-5 md:py-24">
        <BeforeAfter L={L} />
      </section>

      {/* C. Not a talking head */}
      <section data-reveal className="cin-reveal mx-auto max-w-[1200px] px-4 py-16 sm:px-5 md:py-24">
        <SectionHead eyebrow={pick('מה מייחד אותנו', 'What makes us different')} title={pick('לא עוד ראש מדבר.', 'Not a talking head.')} />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {TILES.map(tile => (
            <figure key={tile.label.en}>
              <LoopVideo
                ids={tile.ids}
                alt={tile.alt[L]}
                zoom={tile.zoom}
                badge={tile.ids.length > 1 ? i => (i === 0 ? 'EN' : 'HE') : undefined}
              />
              <figcaption className="mt-3">
                <span className="block text-lg font-semibold">{tile.label[L]}</span>
                <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground">{tile.line[L]}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <Caption className="mt-4 text-center" />
        <p className="mx-auto mt-6 max-w-[52ch] text-center text-lg leading-relaxed">
          {pick('ידיים, גוף ופנים זזים עם המילים. רוב אפליקציות האווטאר נותנות לכם ראש מדבר.', 'Hands, body and face move with the words. Most avatar apps give you a talking head.')}
        </p>
      </section>

      {/* D. Pricing */}
      <section id="pricing" data-reveal className="cin-reveal scroll-mt-24 border-y border-border bg-secondary/60">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-5 md:py-24">
          <SectionHead
            eyebrow={pick('מחירים', 'Pricing')}
            title={pick('משלמים לפי כמות התוכן.', 'Pay for the content you need.')}
            lead={pick('כמה סרטונים תפרסמו השנה? הזיזו ותראו.', 'How many videos will you post this year? Slide and see.')}
          />
          <div className="mt-10">
            <Calculator L={L} />
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLANS.map(plan => (
              <article
                key={plan.key}
                className={`relative flex flex-col rounded-[24px] border p-6 transition duration-200 ease-out hover:-translate-y-1 ${plan.featured ? 'border-2 border-primary bg-card' : 'border-border bg-card/70'}`}
              >
                {plan.featured && (
                  <span className="absolute -top-3 start-6 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                    {pick('הכי פופולרי', 'Most popular')}
                  </span>
                )}
                <h3 className="text-xl">{plan.name[L]}</h3>
                <p className="mt-4 flex items-baseline gap-2">
                  {plan.key === 'bulk' && <span className="text-sm text-muted-foreground">{pick('החל מ-', 'from')}</span>}
                  <span className={`text-[2.6rem] font-bold leading-none ${plan.featured ? 'text-primary' : ''}`}>{plan.price[L]}</span>
                  <span className="text-sm text-muted-foreground">{plan.key === 'bulk' ? pick('לשעה', 'per hour') : plan.unit[L]}</span>
                </p>
                <p className="mt-4 font-semibold">{plan.what[L]}</p>
                <p className="mt-1 text-[15px] leading-snug text-muted-foreground">{plan.example[L]}</p>
                {plan.key !== 'bulk' && <p className="mt-3 text-sm text-muted-foreground">{plan.perHour[L]}</p>}
                <div className="mt-auto pt-6">
                  <WaCta
                    text={plan.wa}
                    label={pick('בחרו בוואטסאפ', 'Choose on WhatsApp')}
                    source={`content_plan_${plan.key}`}
                    variant={plan.featured ? 'gold' : 'ghost'}
                    className="w-full px-5 text-[1rem]"
                  />
                </div>
              </article>
            ))}
          </div>

          <ul className="mx-auto mt-8 flex max-w-[900px] flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] text-muted-foreground">
            <li className="font-semibold text-foreground">{pick('בכל החבילות:', 'Every plan:')}</li>
            {PLAN_INCLUDES.map(item => (
              <li key={item.en} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" aria-hidden />
                {item[L]}
              </li>
            ))}
          </ul>
          <div className="mx-auto mt-8 grid max-w-[900px] gap-3 sm:grid-cols-2">
            <p className="rounded-2xl border border-primary/40 bg-primary/10 px-5 py-4 text-center text-[15px]">
              <span className="font-semibold text-primary">{pick('הצעת מייסדים:', 'Founding offer:')}</span>{' '}
              {pick('ל-20 הלקוחות הראשונים, הסרטון הראשון חינם.', 'our first 20 clients get their first video free.')}
            </p>
            <p className="rounded-2xl border border-border bg-card px-5 py-4 text-center text-[15px]">
              <span className="font-semibold text-primary">{pick('אחריות:', 'Guarantee:')}</span>{' '}
              {pick('לא אהבתם את הסרטון הראשון? לא משלמים.', "Don't like your first video? Don't pay.")}
            </p>
          </div>
          <p className="mt-5 text-center text-[13px] text-muted-foreground">{pick('המחירים בדולרים.', 'Prices in USD.')}</p>
        </div>
      </section>

      {/* E. Comparison */}
      <section id="compare" data-reveal className="cin-reveal mx-auto max-w-[1200px] scroll-mt-24 px-4 py-16 sm:px-5 md:py-24">
        <SectionHead
          eyebrow={pick('השוואה כנה', 'An honest comparison')}
          title={pick('שעה של וידאו מוכן. מי עושה ובכמה.', '1 hour of finished video. Who does it, and for how much.')}
          lead={pick('מחירים מעמודי המחירים הציבוריים, דצמבר 2026.', 'Public price pages, December 2026.')}
        />

        {/* phone: swipe cards, ours first */}
        <div className="-mx-4 mt-10 lg:hidden">
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4" role="list" aria-label={pick('השוואת מחירים', 'Price comparison')}>
            {COMPARE_COLS.map((col, ci) => (
              <article
                key={col.name.en}
                role="listitem"
                className={`w-[78%] max-w-[320px] shrink-0 snap-start rounded-[22px] border p-5 ${col.ours ? 'border-2 border-primary bg-primary/10' : 'border-border bg-card'}`}
              >
                <h3 className={`text-lg ${col.ours ? 'text-primary' : ''}`}>{col.name[L]}</h3>
                <dl className="mt-3 divide-y divide-border">
                  {COMPARE_ROWS.map(row => (
                    <div key={row.label.en} className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="text-sm text-muted-foreground">{row.label[L]}</dt>
                      <dd className={`text-end text-[15px] font-semibold ${col.ours ? 'text-primary' : ''}`}>{row.values[ci][L]}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <p className="px-4 text-center text-[13px] text-muted-foreground">{pick('החליקו לצדדים להשוואה', 'Swipe to compare')}</p>
        </div>

        {/* desktop: table */}
        <div className="mt-10 hidden overflow-hidden rounded-[24px] border border-border lg:block">
          <table className="w-full table-fixed border-collapse text-[15px]">
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="w-[17%] p-4 text-start"><span className="sr-only">{pick('השוואה', 'Comparison')}</span></th>
                {COMPARE_COLS.map(col => (
                  <th key={col.name.en} scope="col" className={`p-4 text-start align-bottom font-semibold ${col.ours ? 'bg-primary/15 text-primary' : 'text-muted-foreground'}`}>{col.name[L]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row, ri) => (
                <tr key={row.label.en} className="border-b border-border last:border-b-0">
                  <th scope="row" className="p-4 text-start font-semibold">{row.label[L]}</th>
                  {row.values.map((v, ci) => (
                    <td key={COMPARE_COLS[ci].name.en} className={`p-4 ${COMPARE_COLS[ci].ours ? `bg-primary/10 font-bold text-primary ${ri === 0 ? 'text-xl' : ''}` : 'text-muted-foreground'}`}>{v[L]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mx-auto mt-5 max-w-[80ch] text-center text-[13px] leading-relaxed text-muted-foreground">
          {pick(
            '* Synthesia: מחיר מסלול. מחיר לגוף מלא אינו פומבי. מחירי המתחרים מעמודי המחירים הציבוריים שלהם, דצמבר 2026. המחירים משתנים.',
            '* Synthesia: plan price; full-body price not public. Competitor prices from their public price pages, December 2026. Prices change.'
          )}
        </p>
      </section>

      {/* F. How it works */}
      <section data-reveal className="cin-reveal border-t border-border">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-5 md:py-24">
          <SectionHead title={pick('איך זה עובד', 'How it works')} />
          <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
            {STEPS.map(({ icon: Icon, title, line }, i) => (
              <li key={title.en} className="flex items-start gap-4 rounded-[22px] border border-border bg-card p-5 md:flex-col md:p-7">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-primary">{i + 1}</span>
                  <span className="mt-1 block text-xl font-semibold">{title[L]}</span>
                  <span className="mt-1.5 block leading-relaxed text-muted-foreground">{line[L]}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* G. Who it's for */}
      <section data-reveal className="cin-reveal mx-auto max-w-[1200px] px-4 pb-16 sm:px-5 md:pb-24">
        <SectionHead title={pick('למי זה מתאים', "Who it's for")} />
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          {AUDIENCE.map(({ icon: Icon, label }) => (
            <li key={label.en} className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-border bg-card px-5 py-2.5 text-[16px] font-semibold">
              <Icon className="h-5 w-5 text-primary" aria-hidden />
              {label[L]}
            </li>
          ))}
        </ul>
      </section>

      {/* H. FAQ */}
      <section id="faq" data-reveal className="cin-reveal mx-auto max-w-[860px] scroll-mt-24 px-4 pb-16 sm:px-5 md:pb-24">
        <SectionHead title={pick('שאלות נפוצות', 'Questions')} />
        <Accordion type="single" collapsible className="mt-8 rounded-[24px] border border-border bg-card px-5 md:px-7">
          {FAQS.map((item, i) => (
            <AccordionItem key={item.q.en} value={`faq-${i}`} className="border-border">
              <AccordionTrigger className="gap-4 py-5 text-start text-base font-semibold hover:no-underline md:text-lg">{item.q[L]}</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground">{item.a[L]}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* I. Final CTA */}
      <section className="cin-band border-t border-border px-4 py-20 text-center sm:px-5 md:py-28">
        <h2 className="mx-auto max-w-[16ch] text-[2.4rem] leading-[1.05] md:text-[4rem]">
          {pick('מפסיקים לצלם.', 'Stop filming.')} <span className="text-primary">{pick('מתחילים לפרסם.', 'Start posting.')}</span>
        </h2>
        <p className="mx-auto mt-5 max-w-[40ch] text-lg text-muted-foreground">{pick('שלחו AVATAR ונכין לכם סרטון דוגמה חינם.', 'Send AVATAR and we make you a free sample video.')}</p>
        <div className="mt-8 flex justify-center">
          <WaCta text="AVATAR" label={pick('אני רוצה דוגמה חינם', 'Get my free sample')} source="content_bottom" className="w-full sm:w-auto" />
        </div>
        <Disclosure>
          {pick(
            'כל האנשים בסרטונים האלה הם מגישי AI. התסריטים הם דוגמאות, והעסקים בהם אינם לקוחות.',
            'Every person in these videos is an AI presenter. The scripts are examples; the businesses in them are not clients.'
          )}
        </Disclosure>
      </section>
    </SiteLayout>
  );
};

export default Content;
