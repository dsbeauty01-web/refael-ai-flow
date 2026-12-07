import { useEffect, useRef } from 'react';
import { Clock, EyeOff, Languages } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import { Eyebrow, H2, Lead, Section, Disclosure } from '@/components/site/kit';
import { useSeo } from '@/components/site/Seo';
import { WhatsAppGlyph } from '@/components/site/icons';
import { Button } from '@/components/ui/button';
import { trackWhatsAppClick } from '@/lib/analytics';
import { useT } from '@/components/refael/i18n';

const DIR = '/videos/presenters';
const WA_HREF = `https://wa.me/972533217125?text=${encodeURIComponent('AVATAR')}`;

type Clip = { id: string; lang: 'he' | 'en'; title: { he: string; en: string }; line: { he: string; en: string }; alt: { he: string; en: string } };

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

function Cta({ label, source }: { label: string; source: string }) {
  return (
    <Button asChild className="primary-cta min-h-[52px] h-auto px-7 py-3.5 text-[1.05rem] font-medium">
      <a href={WA_HREF} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(source)}>
        <WhatsAppGlyph className="h-5 w-5 shrink-0" />
        {label}
      </a>
    </Button>
  );
}

function PresenterCard({ clip, L, caption }: { clip: Clip; L: 'he' | 'en'; caption: string }) {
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
      <div className="overflow-hidden rounded-[28px] border border-[#E6E8EC]" style={{ aspectRatio: '9/16', position: 'relative' }}>
        <video ref={ref} data-presenter src={`${DIR}/${clip.id}_9x16.mp4`} poster={`${DIR}/${clip.id}_poster.jpg`} controls playsInline preload="none" aria-label={clip.alt[L]} className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <p className="mt-2 text-[13px] leading-snug text-[#5B6470]">{caption}</p>
      <h3 className="mt-3 text-lg font-bold">{clip.title[L]}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink/70">{clip.line[L]}</p>
    </figure>
  );
}

const Content = () => {
  const { isHebrew, pick } = useT();
  const L: 'he' | 'en' = isHebrew ? 'he' : 'en';
  useSeo({ path: '/content' });
  const ctaLabel = pick('שלחו AVATAR בוואטסאפ', 'Send AVATAR on WhatsApp', 'Send AVATAR on WhatsApp');
  const caption = pick('מגישת AI לדוגמה. תסריט לדוגמה.', 'AI demo presenter. Example script.', 'AI demo presenter. Example script.');
  const order = isHebrew ? ORDER_HE : ORDER_EN;
  return (
    <SiteLayout whatsappMessage="AVATAR">
      <section className="mx-auto max-w-[1120px] px-5 pt-28 pb-12 text-center md:pt-36">
        <Eyebrow>{pick('מגישי AI', 'AI presenters', 'AI presenters')}</Eyebrow>
        <h1 className="mx-auto mt-4 max-w-[22ch] text-[2.3rem] font-extrabold leading-[1.1] md:text-[3.3rem]">
          {pick('אתם כותבים. ', 'You write the script. ', 'You write the script. ')}
          <span className="text-live-gradient">{pick('הכפיל הדיגיטלי שלכם מציג.', 'Your AI twin presents it.', 'Your AI twin presents it.')}</span>
        </h1>
        <div className="mt-8"><Cta label={ctaLabel} source="content_hero" /></div>
        <div className="mx-auto mt-10 max-w-[1000px] overflow-hidden rounded-[28px] border border-[#E6E8EC]" style={{ aspectRatio: '16/9', position: 'relative' }}>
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
      <Section>
        <ul className="grid gap-5 md:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, ...b }) => (
            <li key={b.en} className="flex items-center gap-3 rounded-3xl border border-ink/10 bg-white/[0.03] p-6 text-[1.05rem]">
              <Icon className="h-6 w-6 shrink-0 text-live-a" aria-hidden />
              {b[L]}
            </li>
          ))}
        </ul>
      </Section>
      <section className="mx-auto max-w-[820px] px-5 pt-6 pb-24 text-center">
        <h2 className="text-3xl font-extrabold md:text-4xl">{pick('רוצים דוגמה למותג שלכם?', 'Want a sample for your brand?')}</h2>
        <div className="mt-8"><Cta label={ctaLabel} source="content_bottom" /></div>
        <Disclosure>{pick('כל האנשים בסרטונים האלה הם מגישי AI. העסקים בתסריטים הם דוגמאות, לא לקוחות.', 'Every person in these videos is an AI presenter. The businesses in the scripts are examples, not clients.')}</Disclosure>
      </section>
    </SiteLayout>
  );
};

export default Content;
