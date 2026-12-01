import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Radio, ShoppingBag } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';

/**
 * / — the hub (Dec 2026 restructure): one promise, three doors.
 * Stores is the flagship door; services and live are smaller. /voices sits in the footer.
 */

const SECTIONS = [
  { href: '#doors', he: 'למי זה', en: 'Who it is for', th: 'Who it is for' },
  { href: '#how', he: 'איך זה עובד', en: 'How it works', th: 'How it works' },
];

const STEPS = [
  {
    he: { t: 'שולחים לנו קישור', d: 'כתובת האתר או החנות שלכם, בוואטסאפ.' },
    en: { t: 'Send us your link', d: 'Your website or store address, on WhatsApp.' },
  },
  {
    he: { t: 'אנחנו מקימים', d: 'היא לומדת את המוצרים, המחירים והמדיניות שלכם. שורת קוד אחת באתר.' },
    en: { t: 'We set her up', d: 'She learns your products, prices and policies. One line of code on your site.' },
  },
  {
    he: { t: 'היא מדברת עם הלקוחות', d: 'עונה, מציגה ומוכרת. אתם רואים כל שיחה וכל ליד בדף הבעלים.' },
    en: { t: 'She talks to your customers', d: 'Answers, shows and sells. You see every conversation and lead on your owner page.' },
  },
];

const Index = () => {
  const { isHebrew, pick } = useT();
  const L = isHebrew ? 'he' : 'en';
  useSeo({ path: '/' });
  const Arrow = () => <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />;

  return (
    <SiteLayout sections={SECTIONS}>
      {/* hero */}
      <section className="mx-auto grid max-w-[1120px] items-center gap-12 px-5 pt-28 pb-16 md:grid-cols-[1.15fr_0.85fr] md:pt-36">
        <div>
          <h1 className="text-[2.5rem] font-extrabold leading-[1.08] md:text-[3.6rem]">
            {pick('פנים חיות של AI לאתר שלכם.', 'A live AI face for your website.', 'A live AI face for your website.')}{' '}
            <span className="text-live-gradient">
              {pick('היא מדברת עם המבקרים, עונה ומוכרת.', 'She talks to visitors, answers, and sells.', 'She talks to visitors, answers, and sells.')}
            </span>
          </h1>
          <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-ink/75">
            {pick(
              'עוזרת AI עם פנים וקול שיושבת באתר שלכם, בעברית ובאנגלית. היא אומרת שהיא AI, ועונה רק מתוך המידע שלכם.',
              'An AI assistant with a face and a voice that lives on your site, in English and Hebrew. She says she is AI, and answers only from your own info.',
              'An AI assistant with a face and a voice that lives on your site, in English and Hebrew. She says she is AI, and answers only from your own info.'
            )}
          </p>
        </div>
        <AdVideo
          src="/videos/store-ask.mp4"
          poster="/videos/store-ask.jpg"
          prio={3}
          tag={pick('חנות הדגמה', 'Demo store', 'Demo store')}
          label={pick('15 שניות בחנות הדגמה: קונה שואלת, היא מציגה מוצרים ומכניסה לעגלה', '15 seconds on a demo store: a shopper asks, she shows products and adds to cart', '15 seconds on a demo store')}
          className="mx-auto w-full max-w-[320px]"
        />
      </section>

      {/* three doors */}
      <section id="doors" className="mx-auto max-w-[1120px] px-5 py-12">
        <Link
          to="/stores"
          className="group block rounded-[28px] border border-ink/15 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-8 transition hover:border-ink/30 md:p-12"
        >
          <ShoppingBag className="h-9 w-9 text-ink/80" aria-hidden />
          <h2 className="mt-4 text-3xl font-extrabold md:text-[2.6rem]">{pick('לחנויות אונליין', 'For online stores', 'For online stores')}</h2>
          <p className="mt-3 max-w-[56ch] text-lg leading-relaxed text-ink/75">
            {pick(
              'היא אומרת שלום ראשונה, עונה בקול, מציגה מוצרים עם מחיר ומידה, ומכניסה לעגלה בנגיעה. עובד עם Shopify. פיילוט חינם ל-14 יום.',
              'She says hi first, answers out loud, shows products with price and size, and puts them in the cart with one tap. Works with Shopify. Free 14-day pilot.',
              'She says hi first, answers out loud, shows products with price and size, and puts them in the cart with one tap. Works with Shopify. Free 14-day pilot.'
            )}
          </p>
          <span className="mt-6 inline-flex items-center gap-2 font-bold text-live-a">
            {pick('לחנויות', 'See it for stores', 'See it for stores')} <Arrow />
          </span>
        </Link>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <Link to="/services" className="group block rounded-[24px] border border-ink/12 bg-white/[0.03] p-7 transition hover:border-ink/30">
            <CalendarCheck className="h-7 w-7 text-ink/70" aria-hidden />
            <h2 className="mt-3 text-2xl font-extrabold">{pick('לעסקי שירות ותורים', 'For services & bookings', 'For services & bookings')}</h2>
            <p className="mt-2 leading-relaxed text-ink/70">
              {pick('קליניקות, מספרות וסטודיו: עונה ושומרת את הליד. 10 ימים חינם.', 'Clinics, salons and studios: she answers and keeps the lead. 10 days free.', 'Clinics, salons and studios: she answers and keeps the lead. 10 days free.')}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 font-semibold text-ink/85">{pick('לפרטים', 'Learn more', 'Learn more')} <Arrow /></span>
          </Link>
          <Link to="/live" className="group block rounded-[24px] border border-ink/12 bg-white/[0.03] p-7 transition hover:border-ink/30">
            <Radio className="h-7 w-7 text-ink/70" aria-hidden />
            <h2 className="mt-3 text-2xl font-extrabold">{pick('ללייב מכירות', 'For live selling', 'For live selling')}</h2>
            <p className="mt-2 leading-relaxed text-ink/70">
              {pick('מנחה AI שמריצה את הלייב, או עומדת לידכם כמנחה שותפה.', 'An AI host that runs your live, or stands next to you as a co-host.', 'An AI host that runs your live, or stands next to you as a co-host.')}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 font-semibold text-ink/85">{pick('לפרטים', 'Learn more', 'Learn more')} <Arrow /></span>
          </Link>
        </div>
      </section>

      {/* how it works */}
      <section id="how" className="mx-auto max-w-[1120px] px-5 pt-16 pb-24">
        <h2 className="text-center text-3xl font-extrabold md:text-4xl">{pick('איך זה עובד', 'How it works', 'How it works')}</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.en.t} className="rounded-3xl border border-ink/10 bg-white/[0.03] p-7">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-bold text-paper">{i + 1}</span>
              <h3 className="mt-4 text-xl font-bold">{s[L].t}</h3>
              <p className="mt-2 leading-relaxed text-ink/70">{s[L].d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-center text-xs text-ink/45">
          {pick('העוזרת היא בינה מלאכותית ואומרת זאת לכל מבקר. הסרטון מציג חנות הדגמה.', 'The assistant is artificial intelligence and tells every visitor so. The video shows a demo store.', 'The assistant is artificial intelligence and tells every visitor so. The video shows a demo store.')}
        </p>
      </section>
    </SiteLayout>
  );
};

export default Index;
