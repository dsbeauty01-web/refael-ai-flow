import { CalendarCheck, MessageCircle, ShieldCheck } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import WaButton from '@/components/site/WaButton';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';

/**
 * /services — services & bookings (clinics, salons, studios). Replaces /clinics and /customer-service.
 * Offer (Refael, 2026-11-17, unchanged): 10 days free, no card, then ₪390 a month, no setup fee.
 */

const WA_TEXT = {
  he: 'היי רפאל, אני רוצה לנסות 10 ימים חינם את העוזרת באתר שלי. כתובת האתר: ',
  en: 'Hi Refael, I want to try the AI assistant on my site free for 10 days. My site: ',
};

const POINTS = [
  {
    icon: MessageCircle,
    he: { t: 'עונה מיד, גם בערב', d: 'רוב השאלות על טיפולים ושירותים מגיעות אחרי שעות העבודה. העוזרת עונה מיד, מתוך המידע של העסק שלכם.' },
    en: { t: 'Answers right away, evenings too', d: 'Most questions about treatments and services come after hours. She answers right away, from your own business info.' },
  },
  {
    icon: CalendarCheck,
    he: { t: 'הליד מחכה לכם', d: 'שם, טלפון ובמה הלקוח מתעניין נשמרים בדף הבעלים שלכם. אתם רק מתקשרים.' },
    en: { t: 'The lead is waiting for you', d: 'Name, phone and what the customer wants are saved on your owner page. You just call back.' },
  },
  {
    icon: ShieldCheck,
    he: { t: 'אנחנו מקימים הכול', d: 'שורת קוד אחת באתר. אנחנו בונים את הדמות, הקול והתשובות, ואתם מאשרים לפני שעולים לאוויר.' },
    en: { t: 'We set it all up', d: 'One line of code on your site. We build the face, the voice and the answers, and you approve before it goes live.' },
  },
];

const STEPS = {
  he: [
    'שולחים לנו את כתובת האתר בוואטסאפ.',
    'תוך כמה ימים העוזרת עולה באתר שלכם, בצבעים ובשם של העסק.',
    '10 ימים בלי תשלום ובלי כרטיס אשראי. רואים יחד כמה פניות הגיעו.',
    'ביום העשירי מחליטים: ממשיכים ב-₪390 לחודש, או נפרדים כידידים.',
  ],
  en: [
    'Send us your website link on WhatsApp.',
    'Within a few days she is live on your site, in your colors and your business name.',
    '10 days with no payment and no credit card. We look together at what came in.',
    'On day 10 you decide: keep going at ₪390 a month, or part as friends.',
  ],
};

const Services = () => {
  const { isHebrew } = useT();
  const L = isHebrew ? 'he' : 'en';
  useSeo({ path: '/services' });
  const cta = (source: string) => (
    <WaButton
      text={WA_TEXT[L]}
      label={isHebrew ? 'שלחו לנו את כתובת האתר בוואטסאפ' : 'Send us your site on WhatsApp'}
      source={source}
    />
  );

  return (
    <SiteLayout whatsappMessage={WA_TEXT[L]}>
      <div className="pt-28 pb-20">
        <section className="mx-auto grid max-w-[1080px] items-center gap-10 px-5 md:grid-cols-[1.1fr_0.9fr]">
          <div className="text-center md:text-start">
            <p className="text-sm font-semibold text-ink/55">
              {isHebrew
                ? 'לעסקי שירות ותורים: קליניקות, מספרות, סטודיו · עוזרת AI (לא נציגה אנושית)'
                : 'For services & bookings: clinics, salons, studios · AI assistant (not a human)'}
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl">
              {isHebrew ? 'מישהו שאל באתר שלכם כמה עולה טיפול. מי ענה לו?' : 'Someone asked on your site what a treatment costs. Who answered?'}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ink/75">
              {isHebrew
                ? 'עוזרת AI יושבת בפינת האתר שלכם, עונה למבקרים בעברית ובאנגלית, ושומרת לכם את השם והטלפון שלהם בדף הבעלים.'
                : 'An AI assistant sits in the corner of your site, answers visitors in English and Hebrew, and saves their name and phone on your owner page.'}
            </p>
            <p className="mt-4 text-xl font-bold">
              {isHebrew ? '10 ימי ניסיון חינם על האתר שלכם. בלי כרטיס אשראי.' : '10 days free on your site. No credit card.'}
            </p>
            <p className="mt-1 text-base text-ink/70">
              {isHebrew ? 'אחרי הניסיון: ₪390 לחודש. בלי דמי הקמה.' : 'After the trial: ₪390 a month. No setup fee.'}
            </p>
            <div className="mt-7">{cta('services_hero')}</div>
            <p className="mt-3 text-sm text-ink/50">
              {isHebrew ? 'בלי התחייבות. מבטלים בהודעת וואטסאפ.' : 'No commitment. Cancel with one WhatsApp message.'}
            </p>
          </div>

          <div className="mx-auto w-full max-w-[320px]">
            <video
              className="w-full rounded-[28px] shadow-2xl"
              src="/m/clinic_demo_he.mp4"
              poster="/m/clinic_demo_poster.jpg"
              controls
              playsInline
              preload="none"
              aria-label={isHebrew ? 'הדגמה של 12 שניות: מבקרת שואלת על מחיר טיפול, העוזרת עונה ושומרת את הפרטים' : '12 second demo: a visitor asks about a treatment price, the assistant answers and saves the details'}
            />
            <p className="mt-2 text-center text-xs text-ink/50">{isHebrew ? 'הדגמה. 12 שניות.' : 'Demo, in Hebrew. 12 seconds.'}</p>
          </div>
        </section>

        <section className="mx-auto mt-16 grid max-w-[1080px] gap-5 px-5 md:grid-cols-3">
          {POINTS.map(({ icon: Icon, ...p }) => (
            <div key={p.en.t} className="rounded-3xl border border-ink/10 bg-white/5 p-6">
              <Icon className="h-7 w-7 text-ink/70" aria-hidden />
              <h2 className="mt-3 text-xl font-bold">{p[L].t}</h2>
              <p className="mt-2 leading-relaxed text-ink/70">{p[L].d}</p>
            </div>
          ))}
        </section>

        <section className="mx-auto mt-16 max-w-[720px] px-5">
          <h2 className="text-center text-2xl font-extrabold md:text-3xl">{isHebrew ? 'איך הניסיון עובד' : 'How the trial works'}</h2>
          <ol className="mt-6 space-y-3">
            {STEPS[L].map((step, i) => (
              <li key={step} className="flex gap-3 rounded-2xl border border-ink/10 bg-white/5 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-paper">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 text-center">{cta('services_bottom')}</div>
          <p className="mt-6 text-center text-xs leading-relaxed text-ink/45">
            {isHebrew
              ? 'העוזרת היא בינה מלאכותית ומציגה את עצמה כך למבקרים. היא לא נותנת ייעוץ רפואי, ושיחות עשויות להישמר לצורך שיפור השירות.'
              : 'The assistant is artificial intelligence and tells visitors so. She gives no medical advice, and conversations may be saved to improve the service.'}
          </p>
        </section>
      </div>
    </SiteLayout>
  );
};

export default Services;
