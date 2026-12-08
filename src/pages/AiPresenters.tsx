import { useEffect, useRef } from 'react';
import {
  CameraOff,
  Check,
  Clapperboard,
  FileText,
  GraduationCap,
  Hand,
  ImagePlus,
  Languages,
  MoveHorizontal,
  Send,
  ShoppingBag,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import { Disclosure, H2, Lead, Section } from '@/components/site/kit';
import { useSeo } from '@/components/site/Seo';
import { WhatsAppGlyph } from '@/components/site/icons';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { trackWhatsAppClick } from '@/lib/analytics';
import { useT } from '@/components/refael/i18n';

const DIR = '/videos/presenters';
export const PRESENTER_WA_HREF = 'https://wa.me/972533217125?text=AVATAR';
export const PRESENTER_OFFER = { priceUsd: 99, maxMinutes: 120, firstDeliveryHours: 48 } as const;

const SEO_TITLE = 'AI Presenter Videos, Done for You | 2 Hours for $99 | Refael.ai';
const SEO_DESCRIPTION = 'Send a script, get finished AI presenter videos with real gestures in English or Hebrew. A done-for-you alternative to HeyGen. 2 hours of video for $99.';

type Language = 'he' | 'en';
type Localized = Record<Language, string>;
type ComparisonColumn = { name: Localized; ours?: boolean };
type ComparisonRow = { label: Localized; values: Localized[]; price?: boolean };

const text = (he: string, en: string): Localized => ({ he, en });

const AUDIENCES = [
  {
    icon: Clapperboard,
    title: text('יוצרים ויוצרי UGC', 'Creators and UGC makers'),
    line: text('מפרסמים כל יום בלי לצלם כל יום.', 'Post every day without filming every day.'),
  },
  {
    icon: GraduationCap,
    title: text('מאמנים ויוצרי קורסים', 'Coaches and course makers'),
    line: text('הופכים את השיעורים שלכם לסרטונים בסוף שבוע אחד.', 'Turn your lessons into videos in a weekend.'),
  },
  {
    icon: ShoppingBag,
    title: text('מותגים וחנויות קטנות', 'Small brands and shops'),
    line: text('סרטוני מוצר, מבצעים ושאלות נפוצות.', 'Product explainers, offers, FAQs.'),
  },
  {
    icon: CameraOff,
    title: text('ביישנים מול המצלמה?', 'Camera shy?'),
    line: text('המגיש מדבר במקומכם.', 'Your presenter does the talking.'),
  },
];

const STEPS = [
  {
    icon: FileText,
    title: text('שולחים את התסריט', 'Send your script'),
    line: text('או רק נושא, ואנחנו עוזרים לעצב אותו.', 'Or a topic, we help shape it.'),
  },
  {
    icon: ImagePlus,
    title: text('בוחרים מגיש', 'Pick a presenter'),
    line: text('בוחרים מראה מהמגישים שלנו, או שולחים תמונה אחת לכפיל AI משלכם.', 'Pick from our looks, or send one photo for your own AI twin.'),
  },
  {
    icon: Send,
    title: text('מקבלים סרטונים מוכנים', 'Get finished videos'),
    line: text('מחוות שמתאימות למילים, כתוביות, וקבצים מוכנים ל-Reels, TikTok, YouTube ולאתר שלכם.', 'Gestures that match the words, subtitles, ready for Reels, TikTok, YouTube and your site.'),
  },
];

const CLIPS = {
  clinic_en: {
    id: 'presenter_clinic_en',
    title: text('מרפאה', 'Clinic'),
    alt: text('דוגמה למגיש AI, סרטון קבלה במרפאה', 'AI presenter example, clinic welcome video'),
  },
  clinic_he: {
    id: 'presenter_clinic_he',
    title: text('מרפאה', 'Clinic'),
    alt: text('דוגמה למגיש AI, סרטון קבלה במרפאה', 'AI presenter example, clinic welcome video'),
  },
  shop: {
    id: 'presenter_shop_en',
    title: text('חנות אונליין', 'Online shop'),
    alt: text('דוגמה למגישת AI, סרטון מוצר לחנות אונליין', 'AI presenter example, online shop product video'),
  },
  course: {
    id: 'presenter_course_en',
    title: text('קורס אונליין', 'Online course'),
    alt: text('דוגמה למגישת AI, סרטון פתיחה לקורס אונליין', 'AI presenter example, online course welcome video'),
  },
  estate_en: {
    id: 'presenter_estate_en',
    title: text('נדל״ן', 'Real estate'),
    alt: text('דוגמה למגיש AI, סרטון הצגת נכס', 'AI presenter example, real estate listing video'),
  },
  estate_he: {
    id: 'presenter_estate_he',
    title: text('נדל״ן', 'Real estate'),
    alt: text('דוגמה למגיש AI, סרטון הצגת נכס', 'AI presenter example, real estate listing video'),
  },
  hr: {
    id: 'presenter_hr_en',
    title: text('עדכון לצוות', 'Company update'),
    alt: text('דוגמה למגיש AI, סרטון עדכון לצוות', 'AI presenter example, company update video'),
  },
};

const ORDER_EN = ['clinic_en', 'shop', 'course', 'estate_en', 'hr'] as const;
const ORDER_HE = ['clinic_he', 'shop', 'course', 'estate_he', 'hr'] as const;

const MAIN_COLUMNS: ComparisonColumn[] = [
  { name: text('Refael.ai AI Presenters', 'Refael.ai AI Presenters'), ours: true },
  { name: text('HeyGen Avatar 6 Turbo', 'HeyGen Avatar 6 Turbo') },
  { name: text('Synthesia', 'Synthesia') },
  { name: text('HeyGen Avatar 6 Pro', 'HeyGen Avatar 6 Pro') },
  { name: text('Kling Avatar (API)', 'Kling Avatar (API)') },
  { name: text('OmniHuman (API)', 'OmniHuman (API)') },
];

const MAIN_ROWS: ComparisonRow[] = [
  {
    label: text('מחיר לשעתיים', 'Price for 2 h'), price: true,
    values: [text('$99', '$99'), text('~$116', '~$116'), text('~$178 *', '~$178 *'), text('~$240', '~$240'), text('~$404', '~$404'), text('~$1,152', '~$1,152')],
  },
  {
    label: text('לשעה', 'Per hour'), price: true,
    values: [text('~$50', '~$50'), text('~$58', '~$58'), text('~$89 *', '~$89 *'), text('~$120', '~$120'), text('~$202', '~$202'), text('~$576', '~$576')],
  },
  {
    label: text('עושים בשבילכם', 'Done for you'),
    values: [text('כן', 'Yes'), text('לא, אתם מכינים', 'No, you make it'), text('לא, אתם מכינים', 'No, you make it'), text('לא, אתם מכינים', 'No, you make it'), text('לא, למפתחים בלבד', 'No, developers only'), text('לא, למפתחים בלבד', 'No, developers only')],
  },
  {
    label: text('מחוות שמתאימות למילים', 'Gestures match the words'),
    values: [text('כן', 'Yes'), text('כן', 'Yes'), text('מוגבל', 'Limited'), text('כן', 'Yes'), text('חלקית', 'Partly'), text('כן', 'Yes')],
  },
  {
    label: text('עברית', 'Hebrew'),
    values: [text('כן, נשמע טבעי', 'Yes, native-sounding'), text('כן', 'Yes'), text('כן', 'Yes'), text('כן', 'Yes'), text('לא צוין', 'Not stated'), text('לא צוין', 'Not stated')],
  },
  {
    label: text('נדרש מסלול חודשי', 'Monthly plan needed'),
    values: [text('לא', 'No'), text('קרדיטים או מסלול', 'Credits / plan'), text('מסלול', 'Plan'), text('קרדיטים או מסלול', 'Credits / plan'), text('תשלום לפי שימוש', 'Pay per use'), text('תשלום לפי שימוש', 'Pay per use')],
  },
];

const PEOPLE_COLUMNS: ComparisonColumn[] = [
  { name: text('Refael.ai', 'Refael.ai'), ours: true },
  { name: text('עורך וידאו עצמאי', 'Freelance video editor') },
  { name: text('סוכנות וידאו', 'Video agency') },
  { name: text('צילום עצמאי', 'Filming yourself') },
];

const PEOPLE_ROWS: ComparisonRow[] = [
  {
    label: text('שעתיים של סרטונים קצרים', '2 hours of short videos'), price: true,
    values: [text('$99', '$99'), text('לרוב $50 ומעלה לכל סרטון קצר', 'often $50+ per short video'), text('$6,000 ומעלה', '$6,000+'), text('חינם, אבל ימים של עבודה', 'free, but days of work')],
  },
  {
    label: text('הזמן שלכם', 'Your time'),
    values: [text('שולחים תסריט', 'send a script'), text('בריפים ובדיקות', 'briefs + reviews'), text('בריפים ופגישות', 'briefs + meetings'), text('מצלמים, חוזרים על דאבלים ועורכים', 'film, retake, edit')],
  },
  {
    label: text('צריך מצלמה', 'Camera needed'),
    values: [text('לא', 'No'), text('כן (אתם)', 'Yes (you)'), text('כן', 'Yes'), text('כן', 'Yes')],
  },
];

const INCLUDED = [
  text('ליטוש התסריט שלכם לוידאו', 'your script polished for video'),
  text('מראה מגיש מוכן או התמונה שלכם', 'a ready presenter look or your own photo'),
  text('מחוות שמתאימות למילים', 'gestures that match the words'),
  text('אנגלית או עברית', 'English or Hebrew'),
  text('קובץ כתוביות', 'subtitles file'),
  text('סבב תיקונים אחד לכל סרטון', '1 round of fixes per video'),
];

const NOT_INCLUDED = [
  text('שיבוט של הקול שלכם. קולות ההדגמה הם קולות מוכנים.', 'a clone of your own voice (demo voices are stock)'),
  text('שידור חי. זמין רק בגישה מוקדמת.', 'live streaming (early access only)'),
];

const WHY_CARDS = [
  {
    icon: Wand2,
    title: text('אתם לא לומדים תוכנה', "You don't learn a tool"),
    line: text('באפליקציות בשירות עצמי אתם כותבים, בוחרים, מפיקים, מתקנים ומייצאים. אנחנו עושים את כל זה.', 'Self-serve apps still need you to write, pick, render, fix and export; we do all of it.'),
  },
  {
    icon: Hand,
    title: text('מחוות שמתאימות למילים', 'Gestures that match the words'),
    line: text('הידיים והגוף זזים בהתאם לדברים שנאמרים, לא בתנועה מעגלית קבועה.', 'Hands and body move with what is said, not a looping idle.'),
  },
  {
    icon: Languages,
    title: text('עברית ואנגלית', 'Hebrew and English'),
    line: text('מגישים שנשמעים טבעי בשתי השפות, עם אותו מראה.', 'Native-sounding presenters in both, same look.'),
  },
];

const SHORT_COMPARISONS = [
  {
    title: text('מול HeyGen', 'vs HeyGen'),
    line: text('HeyGen הוא כלי מצוין שאתם מפעילים. אנחנו שירות: אתם שולחים תסריט, אנחנו שולחים סרטונים מוכנים. שעתיים ב-$99 לעומת כ-$116 ב-Avatar 6 Turbo, ואתם לא עושים כלום.', 'HeyGen is a great tool you operate. We are a service: you send a script, we send finished videos. 2 hours for $99 vs about $116 on Avatar 6 Turbo, and you do nothing.'),
  },
  {
    title: text('מול Synthesia', 'vs Synthesia'),
    line: text('נבנה להדרכות בחברות בתוך מסלול חודשי. אנחנו מוכרים סרטוני מגיש מוכנים ליוצרים ולמותגים קטנים, בלי מסלול, $99 לשעתיים.', 'Built for company training inside a monthly plan. We sell finished presenter videos for creators and small brands, no plan, $99 for 2 hours.'),
  },
  {
    title: text('מול Kling ו-OmniHuman APIs', 'vs Kling / OmniHuman APIs'),
    line: text('מנועים חזקים למפתחים, עם תמחור לפי שנייה. אנחנו נותנים לכם את הסרטון המוכן, לא API.', 'Powerful engines for developers, priced per second. We give you the finished video, not an API.'),
  },
  {
    title: text('מול סוכנות', 'vs an agency'),
    line: text('אותה תחושה של שירות מלא במחיר נמוך בהרבה, עם אספקה בתוך ימים.', 'Same done-for-you feel at a fraction of the price, delivered in days.'),
  },
];

const FAQS = [
  {
    q: text('זה באמת $99 לשעתיים?', 'Is it really $99 for 2 hours?'),
    a: text('כן. עד 120 דקות של וידאו מוכן בסך הכול, מחולק לכמה סרטונים שתרצו. למשל 10 סרטונים של 12 דקות, 40 של 3 דקות, או 120 של דקה.', 'Yes. Up to 120 minutes of finished video in total, split into as many videos as you want (for example 10 videos of 12 min, 40 of 3 min, or 120 of 1 min).'),
  },
  {
    q: text('המגיש יכול להיות אני?', 'Can it be me?'),
    a: text('כן, מתמונה אחת ברורה שלכם. צריך שתהיו הבעלים של הזכויות ותסכימו. הקול שלכם עצמו עדיין לא כלול.', 'Yes, from one clear photo of you (you must own the rights and agree). Your own voice is not included yet.'),
  },
  {
    q: text('באילו שפות?', 'What languages?'),
    a: text('אנגלית ועברית.', 'English and Hebrew.'),
  },
  {
    q: text('כמה מהר זה מוכן?', 'How fast?'),
    a: text('הסרטונים הראשונים מגיעים תוך 48 שעות.', 'First videos within 48 hours.'),
  },
  {
    q: text('הסרטון מסומן כ-AI?', 'Is it labelled as AI?'),
    a: text('כן, תמיד. אנחנו פועלים לפי כללי סימון ה-AI של כל פלטפורמה.', "Yes, always. We follow each platform's AI label rules."),
  },
  {
    q: text('אפשר לצאת איתו ללייב?', 'Can I go live with it?'),
    a: text('מנחי AI בלייב נמצאים בגישה מוקדמת. שאלו אותנו בוואטסאפ.', 'Live AI hosts are in early access. Ask on WhatsApp.'),
  },
  {
    q: text('מה אם לא אהב סרטון?', "What if I don't like a video?"),
    a: text('כלול סבב תיקונים אחד לכל סרטון.', 'One round of fixes per video is included.'),
  },
];

function Cta({ label, source }: { label: string; source: string }) {
  return (
    <Button asChild className="primary-cta h-auto min-h-[52px] w-full whitespace-normal px-7 py-3.5 text-center text-[1.05rem] font-medium sm:w-auto">
      <a href={PRESENTER_WA_HREF} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(source)}>
        <WhatsAppGlyph className="h-5 w-5 shrink-0" />
        {label}
      </a>
    </Button>
  );
}

function PresenterCard({ clip, L }: { clip: (typeof CLIPS)[keyof typeof CLIPS]; L: Language }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const onPlay = () => {
      document.querySelectorAll<HTMLVideoElement>('video[data-presenter-comparison]').forEach(other => {
        if (other !== video) other.pause();
      });
    };
    video.addEventListener('play', onPlay);
    return () => video.removeEventListener('play', onPlay);
  }, []);

  return (
    <figure>
      <div className="relative aspect-[9/16] overflow-hidden rounded-[28px] border border-border bg-card">
        <video
          ref={ref}
          data-presenter-comparison
          src={`${DIR}/${clip.id}_9x16.mp4`}
          poster={`${DIR}/${clip.id}_poster.jpg`}
          controls
          playsInline
          preload="none"
          aria-label={clip.alt[L]}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <figcaption className="mt-2 text-[13px] leading-snug text-muted-foreground">
        {L === 'he' ? 'מגיש AI. תסריט לדוגמה.' : 'AI presenter. Example script.'}
      </figcaption>
      <h3 className="mt-3 text-lg font-semibold">{clip.title[L]}</h3>
    </figure>
  );
}

function PriceValue({ value, showSource, L }: { value: string; showSource: boolean; L: Language }) {
  const tooltip = L === 'he'
    ? 'הערכה לפי מחיר ציבורי לדקה או לקרדיט, דצמבר 2026'
    : 'estimate from public per-minute or per-credit price, Dec 2026';
  const parts = value.split('~');
  return (
    <span className="block">
      <span>
        {parts.length > 1 ? (
          <>
            {parts[0]}
            <span tabIndex={0} title={tooltip} aria-label={tooltip} className="cursor-help underline decoration-dotted underline-offset-2">~</span>
            {parts.slice(1).join('~')}
          </>
        ) : value}
      </span>
      {showSource && (
        <span className="mt-1 block text-[10px] font-normal leading-relaxed text-muted-foreground">
          {L === 'he' ? 'עמודי מחיר ציבוריים, דצמבר 2026' : 'public price pages, December 2026'}
        </span>
      )}
    </span>
  );
}

function CellValue({ row, value, ours, L }: { row: ComparisonRow; value: Localized; ours: boolean; L: Language }) {
  if (!row.price) return <>{value[L]}</>;
  return <PriceValue value={value[L]} showSource={!ours && value.en.includes('$')} L={L} />;
}

function ComparisonBlock({ columns, rows, L, label }: { columns: ComparisonColumn[]; rows: ComparisonRow[]; L: Language; label: string }) {
  return (
    <>
      <p className="mt-8 flex items-center justify-center gap-2 text-[13px] text-muted-foreground lg:hidden">
        <MoveHorizontal className="h-4 w-4" aria-hidden />
        {L === 'he' ? 'החליקו כדי להשוות' : 'Swipe to compare'}
      </p>
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className="-mx-5 mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 lg:hidden"
      >
        {columns.map((column, columnIndex) => (
          <article
            key={column.name.en}
            className={`w-[82vw] max-w-[330px] shrink-0 snap-start overflow-hidden rounded-[20px] border ${column.ours ? 'border-amber-400 bg-amber-50' : 'border-border bg-card'}`}
          >
            <h3 className={`border-b px-5 py-4 text-lg font-semibold ${column.ours ? 'border-amber-400/60' : 'border-border'}`}>{column.name[L]}</h3>
            <dl className="divide-y divide-border">
              {rows.map(row => (
                <div key={row.label.en} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 px-5 py-4">
                  <dt className="text-sm font-semibold text-muted-foreground">{row.label[L]}</dt>
                  <dd className="text-sm leading-relaxed">
                    <CellValue row={row} value={row.values[columnIndex]} ours={!!column.ours} L={L} />
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      <div className="mt-8 hidden overflow-hidden rounded-[24px] border border-border lg:block">
        <table className="w-full table-fixed border-collapse text-start text-[13px]">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="border-b border-border bg-mist">
              <th scope="col" className="w-[15%] p-4 text-start align-top">
                <span className="sr-only">{label}</span>
              </th>
              {columns.map(column => (
                <th key={column.name.en} scope="col" className={`p-3 text-start align-top font-semibold leading-snug ${column.ours ? 'bg-amber-50' : ''}`}>
                  {column.name[L]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.label.en} className="border-b border-border last:border-b-0">
                <th scope="row" className="p-4 text-start align-top font-semibold leading-relaxed">{row.label[L]}</th>
                {row.values.map((value, index) => (
                  <td key={columns[index].name.en} className={`p-3 align-top leading-relaxed ${columns[index].ours ? 'bg-amber-50 font-medium' : 'text-muted-foreground'}`}>
                    <CellValue row={row} value={value} ours={!!columns[index].ours} L={L} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const AiPresenters = () => {
  const { isHebrew, pick } = useT();
  const L: Language = isHebrew ? 'he' : 'en';
  useSeo({ path: '/ai-presenters', title: SEO_TITLE, description: SEO_DESCRIPTION });
  const order = isHebrew ? ORDER_HE : ORDER_EN;
  const ctaLabel = pick('שלחו AVATAR בוואטסאפ', 'Get my videos on WhatsApp');

  return (
    <SiteLayout whatsappMessage="AVATAR">
      <section className="mx-auto max-w-[1120px] px-5 pb-16 pt-28 text-center md:pt-36">
        <h1 className="mx-auto max-w-[24ch] text-[2.3rem] font-semibold leading-[1.1] md:text-[3.3rem]">
          {pick('מגיש AI משלכם. שעתיים של סרטונים מוכנים ב-$99.', 'Your AI presenter. 2 hours of finished video for $99.')}
        </h1>
        <p className="mx-auto mt-6 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">
          {pick('שלחו תסריט, קבלו סרטונים מוכנים עם מגיש שמדבר ומזיז ידיים בהתאם למילים. בלי מצלמה, בלי עריכה, בלי ללמוד תוכנה.', 'Send a script. We deliver ready-to-post presenter videos with real gestures, in English or Hebrew. No camera, no editing, no software to learn.')}
        </p>
        <div className="mt-8 flex justify-center"><Cta label={ctaLabel} source="ai_presenters_hero" /></div>
        <p className="mx-auto mt-5 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
          {pick('מתביישים מול המצלמה? שלחו תסריט. המגיש שלכם עושה את השאר.', 'Done for you. Prices as of December 2026.')}
        </p>
        <AdVideo
          src={`${DIR}/hero_loop_presenters_16x9_720p.mp4`}
          poster={`${DIR}/hero_loop_presenters_poster.jpg`}
          ratio="16/9"
          prio={3}
          silent
          label={pick('ארבעה מגישי AI מדברים זה לצד זה', 'Four AI presenters talking side by side')}
          className="mx-auto mt-10 w-full max-w-[1000px]"
        />
      </section>

      <div className="bg-mist">
        <Section>
          <H2 center>{pick('למי זה מתאים', "Who it's for")}</H2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map(({ icon: Icon, title, line }) => (
              <article key={title.en} className="rounded-[24px] border border-border bg-card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-xl font-semibold leading-snug">{title[L]}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{line[L]}</p>
              </article>
            ))}
          </div>
        </Section>
      </div>

      <Section>
        <H2 center>{pick('איך זה עובד', 'How it works')}</H2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, line }, index) => (
            <li key={title.en} className="rounded-[24px] border border-border bg-card p-6 md:p-7">
              <div className="flex items-center justify-between gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-sm font-semibold text-muted-foreground">{index + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold">{title[L]}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{line[L]}</p>
            </li>
          ))}
        </ol>
      </Section>

      <div className="bg-mist">
        <Section>
          <H2 center>{pick('צפו בהם', 'Watch them')}</H2>
          <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-5">
            {order.map(key => <PresenterCard key={key} clip={CLIPS[key]} L={L} />)}
          </div>
        </Section>
      </div>

      <Section id="pricing">
        <H2 center>{pick('שעתיים של סרטון מוכן. כמה זה עולה.', '2 hours of presenter video. What it costs.')}</H2>
        <Lead center>{pick("אותן שעתיים של וידאו מוכן, עם מחירים מעמודי המחיר הציבוריים של החברות. ברוב האפשרויות האחרות אתם עדיין מכינים את הסרטונים בעצמכם.", "Same 2 hours of finished video, priced from each company's public page. Most of them you still make yourself.")}</Lead>
        <ComparisonBlock columns={MAIN_COLUMNS} rows={MAIN_ROWS} L={L} label={pick('השוואת מחירי מגישי AI', 'AI presenter price comparison')} />
        <p className="mx-auto mt-5 max-w-[80ch] text-center text-[13px] leading-relaxed text-muted-foreground">
          {pick('* Synthesia: מחיר של מסלול חודשי. מחיר לתצוגת גוף מלאה אינו פומבי.', '* Synthesia: monthly plan price; full-body price not public.')}
        </p>

        <h3 className="mt-14 text-center text-2xl font-semibold md:text-3xl">{pick('ומול אנשים', 'Compared with people')}</h3>
        <ComparisonBlock columns={PEOPLE_COLUMNS} rows={PEOPLE_ROWS} L={L} label={pick('השוואה מול אנשים', 'Comparison with people')} />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <article className="rounded-[24px] border border-border bg-card p-6 md:p-7">
            <h3 className="text-2xl font-semibold">{pick('מה כלול', "What's included")}</h3>
            <ul className="mt-5 space-y-3">
              {INCLUDED.map(item => (
                <li key={item.en} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span>{item[L]}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-[24px] border border-border bg-mist p-6 md:p-7">
            <h3 className="text-2xl font-semibold">{pick('לא כלול', 'Not included')}</h3>
            <ul className="mt-5 space-y-3">
              {NOT_INCLUDED.map(item => (
                <li key={item.en} className="flex items-start gap-2.5">
                  <X className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span>{item[L]}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </Section>

      <div className="bg-mist">
        <Section>
          <H2 center>{pick('למה שירות מלא', 'Why done-for-you')}</H2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {WHY_CARDS.map(({ icon: Icon, title, line }) => (
              <article key={title.en} className="rounded-[24px] border border-border bg-card p-6 md:p-7">
                <Icon className="h-7 w-7 text-primary" aria-hidden />
                <h3 className="mt-5 text-xl font-semibold">{title[L]}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{line[L]}</p>
              </article>
            ))}
          </div>
        </Section>
      </div>

      <Section>
        <H2 center>{pick('ההבדל בקצרה', 'The short comparison')}</H2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {SHORT_COMPARISONS.map(item => (
            <article key={item.title.en} className="rounded-[24px] border border-border bg-card p-6 md:p-7">
              <h3 className="text-xl font-semibold">{item.title[L]}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{item.line[L]}</p>
            </article>
          ))}
        </div>
      </Section>

      <div className="bg-mist">
        <Section className="max-w-[900px]">
          <H2 center>{pick('שאלות נפוצות', 'Frequently asked questions')}</H2>
          <Accordion type="single" collapsible className="mt-8 rounded-[24px] border border-border bg-card px-5 md:px-7">
            {FAQS.map((item, index) => (
              <AccordionItem key={item.q.en} value={`faq-${index}`} className="border-border">
                <AccordionTrigger className="gap-4 py-5 text-start text-base font-semibold hover:no-underline md:text-lg">
                  {item.q[L]}
                </AccordionTrigger>
                <AccordionContent className="max-w-[65ch] text-base leading-relaxed text-muted-foreground">
                  {item.a[L]}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>
      </div>

      <section className="px-5 pb-24 pt-16 text-center">
        <div className="mx-auto max-w-[900px] rounded-[28px] border border-primary/20 bg-primary/5 px-5 py-12 md:px-12 md:py-16">
          <Sparkles className="mx-auto h-8 w-8 text-primary" aria-hidden />
          <h2 className="mx-auto mt-5 max-w-[18ch] text-3xl font-semibold leading-tight md:text-5xl">
            {pick('מפסיקים לצלם. מתחילים לפרסם.', 'Stop filming. Start posting.')}
          </h2>
          <div className="mt-8 flex justify-center"><Cta label={ctaLabel} source="ai_presenters_bottom" /></div>
        </div>
        <Disclosure>
          {pick('מגישי AI. תסריטים לדוגמה. מחירי מתחרים לפי עמודי המחיר הציבוריים, דצמבר 2026, עשויים להשתנות.', 'AI presenters. Example scripts. Competitor prices from public price pages, December 2026, may change.')}
        </Disclosure>
      </section>
    </SiteLayout>
  );
};

export default AiPresenters;
