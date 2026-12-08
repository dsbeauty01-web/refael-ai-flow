import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Captions,
  Check,
  Clock,
  Crop,
  EyeOff,
  FileText,
  ImagePlus,
  Languages,
  Repeat2,
  Send,
  Sparkles,
  UserRound,
} from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import { Eyebrow, H2, Lead, Section, Disclosure } from '@/components/site/kit';
import { useSeo } from '@/components/site/Seo';
import { WhatsAppGlyph } from '@/components/site/icons';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { trackWhatsAppClick } from '@/lib/analytics';
import { useT } from '@/components/refael/i18n';

const DIR = '/videos/presenters';
const WA_HREF = `https://wa.me/972533217125?text=${encodeURIComponent('AVATAR')}`;

type Language = 'he' | 'en';
type Localized = Record<Language, string>;
type Clip = { id: string; lang: Language; title: Localized; line: Localized; alt: Localized };

const CLIPS: Record<string, Clip> = {
  clinic_en: { id: 'presenter_clinic_en', lang: 'en', title: { he: 'מרפאה, קבלה', en: 'Clinic front desk' }, line: { he: 'קבלת פנים רגועה שעונה על תורים ושעות פתיחה.', en: 'A calm welcome that answers booking and opening-hours questions.' }, alt: { he: 'מגישת AI בחולצה לבנה מקבלת מטופלים בקבלה של מרפאת שיניים.', en: 'AI presenter in a white blouse welcomes patients at a dental clinic reception.' } },
  clinic_he: { id: 'presenter_clinic_he', lang: 'he', title: { he: 'מרפאה, קבלה', en: 'Clinic front desk' }, line: { he: 'קבלת פנים רגועה שעונה על תורים ושעות פתיחה.', en: 'A calm welcome that answers booking and opening-hours questions.' }, alt: { he: 'מגישת AI בחולצה לבנה מקבלת מטופלים בקבלה של מרפאת שיניים.', en: 'AI presenter in a white blouse welcomes patients at a dental clinic reception.' } },
  estate_en: { id: 'presenter_estate_en', lang: 'en', title: { he: 'נדל״ן', en: 'Real estate' }, line: { he: 'סיור קצר לכל נכס, לפי הטקסט של המודעה.', en: 'A short tour for every listing, from your listing text.' }, alt: { he: 'מגיש AI בבלייזר אפור מציג דירה למכירה.', en: 'AI presenter in a grey blazer introduces an apartment for sale.' } },
  estate_he: { id: 'presenter_estate_he', lang: 'he', title: { he: 'נדל״ן', en: 'Real estate' }, line: { he: 'סיור קצר לכל נכס, לפי הטקסט של המודעה.', en: 'A short tour for every listing, from your listing text.' }, alt: { he: 'מגיש AI בבלייזר אפור מציג דירה למכירה.', en: 'AI presenter in a grey blazer introduces an apartment for sale.' } },
  shop: { id: 'presenter_shop_en', lang: 'en', title: { he: 'חנות אונליין', en: 'Online shop' }, line: { he: 'מגישה שמציגה את הפריט ומסבירה למה הוא שווה.', en: "A presenter who shows the piece and says why it's worth it." }, alt: { he: 'מגישת AI בבלייזר פשתן חרדלי מציגה בלייזר חדש בבוטיק.', en: 'AI presenter in a mustard linen blazer presents a new blazer in a boutique.' } },
  course: { id: 'presenter_course_en', lang: 'en', title: { he: 'קורס אונליין', en: 'Online course' }, line: { he: 'אותה מורה נעימה בכל שיעור.', en: 'The same friendly teacher in every lesson.' }, alt: { he: 'מגישת AI ליד שולחן באולפן קטן מקבלת תלמידים לקורס אונליין.', en: 'AI presenter at a desk in a small studio welcomes students to an online course.' } },
  hr: { id: 'presenter_hr_en', lang: 'en', title: { he: 'עדכון לצוות', en: 'Company update' }, line: { he: 'חדשות לצוות בסרטון קצר במקום מייל ארוך.', en: 'Team news as a short video instead of a long email.' }, alt: { he: 'מגיש AI בבלייזר אפור משתף חדשות עם הצוות.', en: 'AI presenter in a grey blazer shares company news with the team.' } },
};

const ORDER_EN = ['clinic_en', 'shop', 'estate_en', 'course', 'hr'];
const ORDER_HE = ['clinic_he', 'estate_he', 'shop', 'course', 'hr'];

const BENEFITS = [
  { icon: EyeOff, he: 'ביישנים מול מצלמה? לא צריך להופיע בכלל.', en: 'Camera shy? You never have to appear on screen.' },
  { icon: Clock, he: 'חוסכים שעות של צילום, תאורה ועריכה.', en: 'Save hours of filming, lighting and editing.' },
  { icon: Languages, he: 'בעברית ובאנגלית.', en: 'In Hebrew and English.' },
];

const STEPS = [
  {
    icon: ImagePlus,
    title: { he: 'שולחים תמונה ותסריט', en: 'Send your photo and script' },
    line: { he: 'שלחו תמונה אחת, או בחרו אחד ממגישי ה-AI שלנו, ואת התסריט שלכם.', en: 'Send one photo, or pick one of our AI presenters, and your script.' },
  },
  {
    icon: FileText,
    title: { he: 'אנחנו מכינים את הסרטונים', en: 'We make the finished videos' },
    line: { he: 'בעברית או באנגלית, כולל כתוביות.', en: 'Hebrew or English, captions included.' },
  },
  {
    icon: Send,
    title: { he: 'אתם מפרסמים', en: 'You post' },
    line: { he: 'בלי מצלמה, בלי תאורה ובלי דאבלים. משלוח תוך 48 שעות.', en: 'No camera, no lights, no retakes. Delivered within 48 hours.' },
  },
];

const FEATURES = [
  { icon: UserRound, he: 'הפנים שלכם או מגיש AI מוכן', en: 'Your own face or a ready AI presenter' },
  { icon: Languages, he: 'עברית ואנגלית, אותו מגיש בשתי השפות', en: 'Hebrew and English, same presenter in both languages' },
  { icon: Captions, he: 'כתוביות מובנות, מוכן ל-Reels, TikTok ו-Shorts', en: 'Captions burned in, ready for Reels, TikTok and Shorts' },
  { icon: Crop, he: 'אנכי 9:16 ומרובע 1:1', en: 'Vertical 9:16 and square 1:1' },
  { icon: Repeat2, he: 'אותו מראה בכל סרטון', en: 'The same look in every video' },
  { icon: Sparkles, he: 'אנחנו עושים הכול, אין מה ללמוד', en: 'Done for you, nothing to learn' },
];

const COMPARISON_COLUMNS: Localized[] = [
  { he: 'Refael.ai', en: 'Refael.ai' },
  { he: 'HeyGen', en: 'HeyGen' },
  { he: 'Synthesia', en: 'Synthesia' },
  { he: 'סוכנות וידאו', en: 'Video agency' },
];

const COMPARISON_ROWS: { label: Localized; values: Localized[] }[] = [
  {
    label: { he: 'מי עושה את העבודה', en: 'Who does the work' },
    values: [
      { he: 'אנחנו עושים הכול', en: 'We do it all' },
      { he: 'אתם עושים הכול בעצמכם', en: 'You do it yourself' },
      { he: 'אתם עושים הכול בעצמכם', en: 'You do it yourself' },
      { he: 'הם עושים את זה', en: 'They do it' },
    ],
  },
  {
    label: { he: 'מחיר', en: 'Price' },
    values: [
      { he: 'עד שעתיים של סרטונים מוכנים ב-$99, או החל מ-$30 לשעה בכמויות', en: 'Up to 2 hours of finished video for $99, or from $30 per hour for bulk' },
      { he: 'מסלול של $29 עד $149 לחודש, הקרדיטים נגמרים', en: '$29 to $149 per month plan, credits run out' },
      { he: 'החל מכ-$89 לשעת וידאו (מסלול Pro)', en: 'from about $89 per hour of video (Pro plan)' },
      { he: '$50 עד $800 לסרטון', en: '$50 to $800 per video' },
    ],
  },
  {
    label: { he: 'עלות משוערת לשעת וידאו', en: 'Approx. cost per hour of video' },
    values: [
      { he: 'כ-$50 בחבילת ההתחלה, או החל מ-$30 בכמויות', en: 'about $50 for Starter, or from $30 for bulk' },
      { he: 'כ-$58 (Avatar 6 Turbo) עד $120 (Avatar 6 Pro)', en: 'about $58 (Avatar 6 Turbo) to $120 (Avatar 6 Pro)' },
      { he: 'כ-$89', en: 'about $89' },
      { he: '$6,000+ (120 סרטונים)', en: '$6,000+ (120 videos)' },
    ],
  },
  {
    label: { he: 'עקומת למידה', en: 'Learning curve' },
    values: [
      { he: 'אין', en: 'none' },
      { he: 'לומדים את הכלי', en: 'you learn the tool' },
      { he: 'לומדים את הכלי', en: 'you learn the tool' },
      { he: 'אין', en: 'none' },
    ],
  },
  {
    label: { he: 'מנוי חודשי', en: 'Monthly subscription' },
    values: [
      { he: 'לא', en: 'no' },
      { he: 'כן', en: 'yes' },
      { he: 'כן', en: 'yes' },
      { he: 'לא', en: 'no' },
    ],
  },
];

const FAQS = [
  {
    q: { he: 'זה באמת אני?', en: 'Is it really me?' },
    a: { he: 'עם התמונה שלכם, כן: זה הכפיל הדיגיטלי שלכם. הקולות הם קולות מוכנים אלא אם סוכם אחרת, וכל סרטון מסומן כ-AI.', en: 'With your photo, yes: your AI twin. Voices are stock voices unless agreed otherwise, and every video is labeled AI.' },
  },
  {
    q: { he: 'באילו שפות?', en: 'Which languages?' },
    a: { he: 'עברית ואנגלית.', en: 'Hebrew and English.' },
  },
  {
    q: { he: 'כמה מהר זה מוכן?', en: 'How fast?' },
    a: { he: '48 שעות לחבילת ההתחלה.', en: '48 hours for the starter pack.' },
  },
  {
    q: { he: 'מי כותב את התסריט?', en: 'Who writes the script?' },
    a: { he: 'אתם, או שאנחנו עוזרים לעצב אותו.', en: 'You do, or we help shape it.' },
  },
  {
    q: { he: 'אפשר להשתמש בסרטונים לפרסומות?', en: 'Can I use the videos for ads?' },
    a: { he: 'כן, הם שלכם.', en: "Yes, they're yours." },
  },
  {
    q: { he: 'מה צריך לשלוח?', en: 'What do I need to send?' },
    a: { he: 'תמונה אחת ברורה והתסריט.', en: '1 clear photo and the script.' },
  },
];

function Cta({ label, source, message = 'AVATAR', secondary = false }: { label: string; source: string; message?: 'AVATAR' | 'SAMPLE' | 'BULK'; secondary?: boolean }) {
  const href = message === 'AVATAR' ? WA_HREF : `https://wa.me/972533217125?text=${encodeURIComponent(message)}`;
  return (
    <Button
      asChild
      variant={secondary ? 'outline' : 'default'}
      className={`${secondary ? 'border-primary/30 bg-background text-primary hover:bg-primary/5 hover:text-primary' : 'primary-cta'} h-auto min-h-[52px] w-full whitespace-normal px-7 py-3.5 text-center text-[1.05rem] font-medium sm:w-auto`}
    >
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(source)}>
        <WhatsAppGlyph className="h-5 w-5 shrink-0" />
        {label}
      </a>
    </Button>
  );
}

function PresenterCard({ clip, L, caption }: { clip: Clip; L: Language; caption: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const onPlay = () => { document.querySelectorAll<HTMLVideoElement>('video[data-presenter]').forEach(o => { if (o !== v) o.pause(); }); };
    v.addEventListener('play', onPlay);
    return () => v.removeEventListener('play', onPlay);
  }, []);
  return (
    <figure>
      <div className="relative aspect-[9/16] overflow-hidden rounded-[28px] border border-border">
        <video ref={ref} data-presenter src={`${DIR}/${clip.id}_9x16.mp4`} poster={`${DIR}/${clip.id}_poster.jpg`} controls playsInline preload="none" aria-label={clip.alt[L]} className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <p className="mt-2 text-[13px] leading-snug text-muted-foreground">{caption}</p>
      <h3 className="mt-3 text-lg font-bold">{clip.title[L]}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink/70">{clip.line[L]}</p>
    </figure>
  );
}

const Content = () => {
  const { isHebrew, pick } = useT();
  const L: Language = isHebrew ? 'he' : 'en';
  useSeo({ path: '/content' });
  const ctaLabel = pick('שלחו AVATAR בוואטסאפ', 'Send AVATAR on WhatsApp');
  const sampleLabel = pick('קבלו סרטון דוגמה חינם', 'Get a free sample video');
  const caption = pick('מגישת AI לדוגמה. תסריט לדוגמה.', 'AI demo presenter. Example script.');
  const order = isHebrew ? ORDER_HE : ORDER_EN;

  return (
    <SiteLayout whatsappMessage="AVATAR">
      <section className="mx-auto max-w-[1120px] px-5 pb-12 pt-28 text-center md:pt-36">
        <Eyebrow>{pick('מגישי AI', 'AI presenters')}</Eyebrow>
        <h1 className="mx-auto mt-4 max-w-[22ch] text-[2.3rem] font-extrabold leading-[1.1] md:text-[3.3rem]">
          {pick('אתם כותבים. ', 'You write the script. ')}
          <span className="text-live-gradient">{pick('הכפיל הדיגיטלי שלכם מציג.', 'Your AI twin presents it.')}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[34ch] text-xl font-semibold leading-relaxed text-ink md:text-2xl">
          {pick('עד שעתיים של סרטונים מוכנים ב-$99. אנחנו עושים הכול.', 'Up to 2 hours of finished video for $99. Done for you.')}
        </p>
        <div className="mx-auto mt-8 flex max-w-[560px] flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center">
          <Cta label={ctaLabel} source="content_hero" />
          <Cta label={sampleLabel} source="content_hero_sample" message="SAMPLE" secondary />
        </div>
        <div className="hero-video relative mx-auto mt-10 aspect-video max-w-[1000px] overflow-hidden rounded-[28px] border border-border">
          <video src={`${DIR}/hero_loop_presenters_16x9_720p.mp4`} poster={`${DIR}/hero_loop_presenters_poster.jpg`} autoPlay muted loop playsInline preload="metadata" aria-label={pick('ארבעה מגישי AI מדברים זה לצד זה.', 'Four AI presenters talking side by side.')} className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </section>

      <Section id="presenters">
        <H2>{pick('מגישי AI, מוכנים לפרסום', 'AI presenters, ready-made')}</H2>
        <Lead>{pick('שלחו תמונה אחת ותסריט. אנחנו מכינים את הסרטונים המוכנים, בעברית או באנגלית.', 'Send one photo and your script. We make the finished videos, in Hebrew or English, ready to post.')}</Lead>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-5">
          {order.map(k => <PresenterCard key={k} clip={CLIPS[k]} L={L} caption={caption} />)}
        </div>
      </Section>

      <Section className="pt-0">
        <ul className="grid gap-5 md:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, ...b }) => (
            <li key={b.en} className="flex items-center gap-3 rounded-3xl border border-border bg-card p-6 text-[1.05rem]">
              <Icon className="h-6 w-6 shrink-0 text-primary" aria-hidden />
              {b[L]}
            </li>
          ))}
        </ul>
      </Section>

      <div className="bg-mist">
        <Section id="how-it-works">
          <H2 center>{pick('איך זה עובד', 'How it works')}</H2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, line }, index) => (
              <article key={title.en} className="rounded-[24px] border border-border bg-card p-6 md:p-7">
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-sm font-semibold text-muted-foreground">{index + 1}</span>
                </div>
                <h3 className="mt-6 text-xl font-bold">{title[L]}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{line[L]}</p>
              </article>
            ))}
          </div>
        </Section>
      </div>

      <Section id="features">
        <H2 center>{pick('כל מה שצריך כדי לפרסם', 'Everything you need to post')}</H2>
        <Lead center>{pick('סרטונים מוכנים שמרגישים חלק מהמותג שלכם.', 'Finished videos that feel like part of your brand.')}</Lead>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, ...feature }) => (
            <article key={feature.en} className="rounded-[24px] border border-border bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-primary/10 text-primary">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold leading-snug">{feature[L]}</h3>
            </article>
          ))}
        </div>
      </Section>

      <div className="bg-mist">
        <Section id="pricing">
          <H2 center>{pick('מחירון פשוט', 'Simple pricing')}</H2>
          <Lead center>{pick('מתחילים בדוגמה חינם וממשיכים בקצב שמתאים לכם.', 'Start with a free sample and continue at your own pace.')}</Lead>
          <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-3">
            <article className="flex flex-col rounded-[24px] border border-border bg-card p-6 md:p-7">
              <h3 className="text-xl font-bold">{pick('דוגמה חינם', 'Free sample')}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{pick('סרטון קצר אחד עם התסריט שלכם.', '1 short video with your script.')}</p>
              <p className="mt-7 text-4xl font-extrabold">{pick('חינם', 'Free')}</p>
              <div className="mt-auto pt-8">
                <Cta label={pick('אני רוצה דוגמה', 'Get my sample')} source="content_pricing_sample" message="SAMPLE" secondary />
              </div>
            </article>

            <article className="relative flex flex-col rounded-[24px] border-2 border-primary bg-card p-6 md:p-7">
              <span className="absolute -top-3 start-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                {pick('הכי פופולרי', 'Most popular')}
              </span>
              <h3 className="text-xl font-bold">{pick('חבילת התחלה', 'Starter pack')}</h3>
              <ul className="mt-5 space-y-3 text-muted-foreground">
                {[
                  { he: 'עד שעתיים של וידאו מוכן', en: 'Up to 2 hours of finished video' },
                  { he: 'מחולק לכמה סרטונים שתרצו', en: 'Split into as many videos as you want' },
                  { he: 'עד 120 דקות בסך הכול', en: 'Up to 120 minutes in total' },
                  { he: 'עברית או אנגלית', en: 'Hebrew or English' },
                  { he: 'קובץ כתוביות וסבב תיקונים אחד', en: 'Subtitles file and 1 round of fixes' },
                ].map(item => (
                  <li key={item.en} className="flex items-start gap-2.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                    <span>{item[L]}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                <p className="text-4xl font-extrabold">$99</p>
                <p className="mt-1 text-sm text-muted-foreground">{pick('כ-$50 לשעת וידאו מוכן', 'About $50 per hour of finished video')}</p>
              </div>
              <div className="mt-auto pt-8">
                <Cta label={ctaLabel} source="content_pricing_starter" />
              </div>
            </article>

            <article className="flex flex-col rounded-[24px] border border-border bg-card p-6 md:p-7">
              <h3 className="text-xl font-bold">{pick('כמויות גדולות', 'Bulk')}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{pick('שעה של וידאו מוכן, בערך 120 סרטונים קצרים.', '1 hour of finished video, about 120 short videos.')}</p>
              <div className="mt-7">
                <p className="text-3xl font-extrabold leading-tight">{pick('החל מ-$30 לשעה', 'from $30 per hour')}</p>
                <p className="mt-2 text-sm text-muted-foreground">{pick('$0.50 לדקה', '$0.50 per minute')}</p>
              </div>
              <div className="mt-auto pt-8">
                <Cta label={pick('דברו איתנו על כמויות', 'Talk about bulk')} source="content_pricing_bulk" message="BULK" secondary />
              </div>
            </article>
          </div>
          <div className="mt-8 flex justify-center">
            <Button asChild variant="outline" className="h-auto min-h-[52px] w-full border-primary/30 bg-background px-7 py-3.5 text-primary hover:bg-primary/5 hover:text-primary sm:w-auto">
              <Link to="/ai-presenters">{pick('ראו את ההשוואה המלאה', 'See the full comparison')}</Link>
            </Button>
          </div>
          <p className="mt-6 text-center text-[13px] text-muted-foreground">
            {pick('המחירים בדולרים. הצעה סופית בוואטסאפ.', 'Prices in USD. Final quote on WhatsApp.')}
          </p>
        </Section>
      </div>

      <Section id="comparison">
        <H2 center>{pick('למה לא פשוט להשתמש באפליקציית אווטאר?', 'Why not just use an avatar app?')}</H2>
        <Lead center>{pick('ההבדל הוא כמה עבודה נשארת אצלכם.', 'The difference is how much work stays with you.')}</Lead>

        <div className="mt-10 space-y-4 lg:hidden">
          {COMPARISON_COLUMNS.map((column, columnIndex) => (
            <article key={column.en} className={`overflow-hidden rounded-[20px] border ${columnIndex === 0 ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}>
              <h3 className={`border-b px-5 py-4 text-lg font-bold ${columnIndex === 0 ? 'border-primary/20 text-primary' : 'border-border'}`}>{column[L]}</h3>
              <dl className="divide-y divide-border">
                {COMPARISON_ROWS.map(row => (
                  <div key={row.label.en} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 px-5 py-4">
                    <dt className="text-sm font-semibold text-muted-foreground">{row.label[L]}</dt>
                    <dd className="text-sm leading-relaxed">{row.values[columnIndex][L]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>

        <div className="mt-10 hidden overflow-hidden rounded-[24px] border border-border lg:block">
          <table className="w-full table-fixed border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-mist">
                <th scope="col" className="w-[20%] p-5 text-start">
                  <span className="sr-only">{pick('השוואה', 'Comparison')}</span>
                </th>
                {COMPARISON_COLUMNS.map((column, index) => (
                  <th key={column.en} scope="col" className={`p-5 text-start align-top font-bold ${index === 0 ? 'bg-primary/10 text-primary' : ''}`}>{column[L]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map(row => (
                <tr key={row.label.en} className="border-b border-border last:border-b-0">
                  <th scope="row" className="p-5 text-start align-top font-semibold">{row.label[L]}</th>
                  {row.values.map((value, index) => (
                    <td key={COMPARISON_COLUMNS[index].en} className={`p-5 align-top leading-relaxed ${index === 0 ? 'bg-primary/5 font-medium' : 'text-muted-foreground'}`}>{value[L]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mx-auto mt-5 max-w-[75ch] text-center text-[13px] leading-relaxed text-muted-foreground">
          {pick('מחירי המתחרים נכונים לדצמבר 2026, מעמודי המחירים הציבוריים שלהם. המחירים משתנים, מומלץ לבדוק באתרים שלהם.', 'Competitor prices as of Dec 2026, from their public price pages. Prices change; check their sites.')}
        </p>
      </Section>

      <div className="bg-mist">
        <Section id="faq" className="max-w-[900px]">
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
          <Camera className="mx-auto h-8 w-8 text-primary" aria-hidden />
          <h2 className="mx-auto mt-5 max-w-[18ch] text-3xl font-extrabold leading-tight md:text-5xl">
            {pick('מפסיקים לצלם. מתחילים לפרסם.', 'Stop filming. Start posting.')}
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">{pick('רוצים דוגמה למותג שלכם?', 'Want a sample for your brand?')}</p>
          <div className="mx-auto mt-8 flex max-w-[560px] flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center">
            <Cta label={ctaLabel} source="content_bottom" />
            <Cta label={sampleLabel} source="content_bottom_sample" message="SAMPLE" secondary />
          </div>
        </div>
        <Disclosure>{pick('כל האנשים בסרטונים האלה הם מגישי AI. העסקים בתסריטים הם דוגמאות, לא לקוחות.', 'Every person in these videos is an AI presenter. The businesses in the scripts are examples, not clients.')}</Disclosure>
      </section>
    </SiteLayout>
  );
};

export default Content;
