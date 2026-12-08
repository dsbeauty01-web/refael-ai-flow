import { Link } from 'react-router-dom';
import {
  ArrowRight, CalendarCheck, Radio, ShoppingBag, Clapperboard, FlaskConical,
  MessageCircle, ShoppingCart, PackageSearch, UserPlus, LayoutDashboard, BookOpen, Link2, Sparkles,
} from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import WaButton from '@/components/site/WaButton';
import { Eyebrow, H2, Lead, Section, Disclosure } from '@/components/site/kit';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';
import ChannelLogos from '@/components/site/ChannelLogos';
import SocialLinks from '@/components/site/SocialLinks';

/**
 * / — the hub. Dec 2026 restructure (stores / services / live) plus the Dec 2 restore:
 * the AI host clips (he + en), proof videos, short reels and the live proof are back,
 * with two new doors (/content, /lab) and a "new" strip.
 * Copy rules: no em dashes, no character names, no "never sleeps", no invented numbers.
 */

const SECTIONS = [
  { href: '#doors', he: 'מה אנחנו בונים', en: 'What we build', th: 'What we build' },
  { href: '#hosts', he: 'המנחות', en: 'The AI hosts', th: 'The AI hosts' },
  { href: '#proof', he: 'הוכחות', en: 'Proof', th: 'Proof' },
  { href: '#lab', he: 'המעבדה', en: 'Our lab', th: 'Our lab' },
  { href: '#how', he: 'איך זה עובד', en: 'How it works', th: 'How it works' },
];

const STEPS = [
  {
    he: { t: 'שולחים לנו קישור', d: 'את כתובת האתר או החנות שלכם, בוואטסאפ.' },
    en: { t: 'Send us your link', d: 'Your website or store address, on WhatsApp.' },
  },
  {
    he: { t: 'אנחנו מקימים', d: 'היא לומדת את המוצרים, המחירים והמדיניות שלכם. באתר מוסיפים שורת קוד אחת.' },
    en: { t: 'We set her up', d: 'She learns your products, prices and policies. Your site gets one line of code.' },
  },
  {
    he: { t: 'היא מדברת עם הלקוחות', d: 'עונה, מציגה ומוכרת. אתם רואים כל שיחה וכל ליד בדף הבעלים.' },
    en: { t: 'She talks to your customers', d: 'She answers, shows and sells. You see every chat and every lead on your owner page.' },
  },
];

const NEW_FEATURES = [
  {
    icon: ShoppingCart, to: '/stores',
    he: { t: 'עוזרת AI לחנות', d: 'כרטיסי מוצר, עגלה, מעקב הזמנה, איסוף לידים ודף בעלים.' },
    en: { t: 'AI shop assistant', d: 'Product cards, cart, order status, lead capture and an owner page.' },
  },
  {
    icon: Radio, to: '/live#cohost',
    he: { t: 'מנחה שותפה בלייב', d: 'עומדת לידכם במצלמה ועונה לצ׳אט בזמן שאתם מוכרים.' },
    en: { t: 'Live AI co-host', d: 'Stands next to you on camera and takes the chat while you sell.' },
  },
  {
    icon: Clapperboard, to: '/content',
    he: { t: 'תוכן וידאו מוכן', d: 'סרטוני מגיש AI בעברית ובאנגלית. אנחנו עושים הכל, אתם מקבלים MP4.' },
    en: { t: 'Done-for-you video', d: 'AI presenter videos in Hebrew and English. We do the work, you get MP4s.' },
  },
  {
    icon: FlaskConical, to: '/lab',
    he: { t: 'המעבדה', d: 'מורה AI לריקוד שרואה את הילד, וסיפורים שמקשיבים.' },
    en: { t: 'The lab', d: 'An AI dance teacher that sees the child, and stories that listen.' },
  },
];

const ACTIONS = [
  {
    icon: MessageCircle,
    he: { t: 'וואטסאפ ומסנג׳ר', d: 'שולחת הודעה, קישור ותזכורת. הלקוח מקבל תשובה בלי לחכות.' },
    en: { t: 'WhatsApp and Messenger', d: 'Sends the message, the link and the follow-up. Customers get an answer without waiting.' },
  },
  {
    icon: ShoppingCart,
    he: { t: 'מכירה', d: 'מציגה מוצר עם מחיר ושולחת קישור קנייה ישיר.' },
    en: { t: 'Selling', d: 'Shows a product with its price and sends a direct buy link.' },
  },
  {
    icon: CalendarCheck,
    he: { t: 'קביעת תורים', d: 'בודקת מה פנוי ביומן וקובעת תור מתוך השיחה.' },
    en: { t: 'Booking', d: 'Checks your calendar and books a slot from inside the chat.' },
  },
  {
    icon: BookOpen,
    he: { t: 'עונה מהמידע שלכם', d: 'מוצרים, מחירים, משלוחים, החזרות ושעות פתיחה. רק מה שנתתם לה.' },
    en: { t: 'Answers from your info', d: 'Products, prices, shipping, returns and hours. Only what you gave her.' },
  },
  {
    icon: UserPlus,
    he: { t: 'שומרת לידים', d: 'שם, טלפון ומה רצו. הכל נשמר בלי שתקלידו שורה.' },
    en: { t: 'Keeps the leads', d: 'Name, phone and what they wanted, saved without you typing a line.' },
  },
  {
    icon: Link2,
    he: { t: 'מתחברת לכלים שלכם', d: 'דרך n8n: SMS, CRM, גיליון, חשבונית ועוד.' },
    en: { t: 'Plugs into your tools', d: 'Through n8n: SMS, CRM, sheets, invoices and more.' },
  },
];

/** Short vertical reels. Hebrew gets the Hebrew cuts, English and Thai get the English cuts. */
const REELS = {
  he: [
    { id: 'reel-3-why-us-he', label: 'למה דווקא אנחנו' },
    { id: 'reel-4-any-business-he', label: 'כל סוג עסק' },
    { id: 'reel-2-chat-he', label: 'במקום צ׳אט רגיל' },
    { id: 'reel-5-watch-it-work-he', label: 'ככה זה עובד' },
  ],
  en: [
    { id: 'reel-3-why-us-en', label: 'Why us' },
    { id: 'reel-4-any-business-en', label: 'Any business' },
    { id: 'reel-3-why-us-he', label: 'Why us (in Hebrew)' },
    { id: 'reel-4-any-business-he', label: 'Any business (in Hebrew)' },
  ],
};

const Index = () => {
  const { isHebrew, pick } = useT();
  const L = isHebrew ? 'he' : 'en';
  useSeo({ path: '/' });
  const Arrow = () => <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />;
  const card = 'group block rounded-[24px] border border-ink/12 bg-white/[0.03] p-7 transition hover:border-ink/30';

  return (
    <SiteLayout sections={SECTIONS}>
      {/* hero */}
      <section className="mx-auto grid max-w-[1120px] items-center gap-12 px-5 pt-28 pb-16 md:grid-cols-[1.15fr_0.85fr] md:pt-36">
        <div>
          <h1 className="text-[2.5rem] font-extrabold leading-[1.08] md:text-[3.6rem]">
            {pick('פנים חיות של AI לעסק שלכם.', 'A live AI face for your business.', 'A live AI face for your business.')}{' '}
            <span className="text-live-gradient">
              {pick('היא מדברת, עונה ומוכרת.', 'She talks, answers and sells.', 'She talks, answers and sells.')}
            </span>
          </h1>
          <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-ink/75">
            {pick(
              'עוזרת AI עם פנים וקול: באתר, בחנות ובלייב. בעברית ובאנגלית. היא אומרת שהיא AI, ועונה רק מתוך המידע שלכם.',
              'An AI assistant with a face and a voice: on your site, in your store and on your live. In English and Hebrew. She says she is AI, and answers only from your own info.',
              'An AI assistant with a face and a voice: on your site, in your store and on your live. In English and Hebrew. She says she is AI, and answers only from your own info.'
            )}
          </p>
          <div className="mt-8">
            <WaButton
              text={pick('היי רפאל, ראיתי את האתר ואשמח לשמוע עוד. העסק שלי: ', 'Hi Refael, I saw the site and want to hear more. My business: ', 'Hi Refael, I saw the site and want to hear more. My business: ')}
              label={pick('דברו איתנו בוואטסאפ', 'Talk to us on WhatsApp', 'Talk to us on WhatsApp')}
              source="home_hero"
            />
          </div>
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

      {/* new features strip */}
      <section aria-label={pick('חדש', 'New', 'New')} className="mx-auto max-w-[1120px] px-5 pb-6">
        <div className="rounded-[24px] border border-live-a/30 bg-gradient-to-br from-live-a/[0.08] to-transparent p-5 md:p-6">
          <p className="flex items-center gap-2 text-sm font-bold text-live-a">
            <Sparkles className="h-4 w-4" aria-hidden /> {pick('חדש החודש', 'New this month', 'New this month')}
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {NEW_FEATURES.map(({ icon: Icon, to, ...f }) => (
              <li key={to}>
                <Link to={to} className="flex h-full gap-3 rounded-2xl p-3 transition hover:bg-ink/[0.05]">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink/70" aria-hidden />
                  <span>
                    <span className="block font-bold">{f[L].t}</span>
                    <span className="mt-1 block text-[0.92rem] leading-relaxed text-ink/65">{f[L].d}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* AI presenter offer and comparison */}
      <section aria-label={pick('השוואת מגישי AI', 'AI presenter comparison')} className="mx-auto max-w-[1120px] px-5 pb-6">
        <Link to="/ai-presenters" className="flex items-center gap-4 rounded-[20px] border border-border bg-card p-5 transition hover:border-primary/40">
          <Clapperboard className="h-6 w-6 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-bold">{pick('מגיש AI משלכם: שעתיים של סרטונים מוכנים ב-$99', 'Your AI presenter: 2 hours of finished video for $99')}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{pick('ראו את ההשוואה המלאה', 'See the full comparison')}</span>
          </span>
          <Arrow />
        </Link>
      </section>

      {/* four doors */}
      <section id="doors" className="mx-auto max-w-[1120px] scroll-mt-24 px-5 py-12">
        <Link
          to="/stores"
          className="group block rounded-[28px] border border-ink/15 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-8 transition hover:border-ink/30 md:p-12"
        >
          <ShoppingBag className="h-9 w-9 text-ink/80" aria-hidden />
          <h2 className="mt-4 text-3xl font-extrabold md:text-[2.6rem]">{pick('לחנויות אונליין', 'For online stores', 'For online stores')}</h2>
          <p className="mt-3 max-w-[56ch] text-lg leading-relaxed text-ink/75">
            {pick(
              'היא אומרת שלום ראשונה, עונה בקול, מציגה מוצרים עם מחיר ומידה, ומכניסה לעגלה בנגיעה. עובד עם Shopify. פיילוט חינם ל־14 יום.',
              'She says hi first, answers out loud, shows products with price and size, and adds them to the cart in one tap. Works with Shopify. Free 14-day pilot.',
              'She says hi first, answers out loud, shows products with price and size, and adds them to the cart in one tap. Works with Shopify. Free 14-day pilot.'
            )}
          </p>
          <span className="mt-6 inline-flex items-center gap-2 font-bold text-live-a">
            {pick('לחנויות', 'See it for stores', 'See it for stores')} <Arrow />
          </span>
        </Link>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <Link to="/services" className={card}>
            <CalendarCheck className="h-7 w-7 text-ink/70" aria-hidden />
            <h2 className="mt-3 text-2xl font-extrabold">{pick('לעסקי שירות ותורים', 'For services & bookings', 'For services & bookings')}</h2>
            <p className="mt-2 leading-relaxed text-ink/70">
              {pick('קליניקות, מספרות וסטודיו: עונה ושומרת את הליד. 10 ימים חינם.', 'Clinics, salons and studios: she answers and keeps the lead. 10 days free.', 'Clinics, salons and studios: she answers and keeps the lead. 10 days free.')}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 font-semibold text-ink/85">{pick('לפרטים', 'Learn more', 'Learn more')} <Arrow /></span>
          </Link>
          <Link to="/live" className={card}>
            <Radio className="h-7 w-7 text-ink/70" aria-hidden />
            <h2 className="mt-3 text-2xl font-extrabold">{pick('ללייב מכירות', 'For live selling', 'For live selling')}</h2>
            <p className="mt-2 leading-relaxed text-ink/70">
              {pick('מנחה AI שמריצה את הלייב, או עומדת לידכם כמנחה שותפה.', 'An AI host that runs your live, or stands next to you as your co-host.', 'An AI host that runs your live, or stands next to you as your co-host.')}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 font-semibold text-ink/85">{pick('לפרטים', 'Learn more', 'Learn more')} <Arrow /></span>
            <div className="mt-5 border-t border-ink/10 pt-4"><ChannelLogos size="sm" /></div>
          </Link>
          <Link to="/content" className={card}>
            <Clapperboard className="h-7 w-7 text-ink/70" aria-hidden />
            <h2 className="mt-3 text-2xl font-extrabold">{pick('תוכן וידאו AI למותגים', 'AI video content for brands', 'AI video content for brands')}</h2>
            <p className="mt-2 leading-relaxed text-ink/70">
              {pick('מגיש AI שמדבר בעברית ובאנגלית. אנחנו כותבים, מפיקים ושולחים לכם קבצי MP4 מוכנים.', 'An AI presenter in English and Hebrew. We write, make and deliver finished MP4 files.', 'An AI presenter in English and Hebrew. We write, make and deliver finished MP4 files.')}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 font-semibold text-ink/85">{pick('לפרטים', 'Learn more', 'Learn more')} <Arrow /></span>
          </Link>
        </div>
      </section>

      {/* the AI hosts, he + en */}
      <Section id="hosts">
        <Eyebrow>{pick('שמעו אותם', 'Hear them', 'Hear them')}</Eyebrow>
        <H2>{pick('בחרו מנחה: מציאותי או מונפש', 'Pick your host: realistic or animated')}</H2>
        <Lead>
          {pick(
            'קול טבעי ושפתיים מסונכרנות. לחצו על הרמקול כדי לשמוע. אפשר לבחור מראה, קול ושם שמתאימים לעסק שלכם.',
            'A natural voice and lips in sync. Tap the speaker to hear her. You choose the look, the voice and the name that fit your business.'
          )}
        </Lead>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
          <figure>
            <AdVideo src="/agent/talk-he.mp4" poster="/agent/talk.jpg" ratio="4/5" label="המנחה מדברת בעברית" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('בעברית', 'In Hebrew')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/chars/avi.mp4" poster="/chars/avi.jpg" ratio="4/5" label="A 3D character host speaking Hebrew" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('דמות תלת ממדית, בעברית', '3D character, in Hebrew')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/chars/pip.mp4" poster="/chars/pip.jpg" ratio="4/5" label={pick('גור כלבים מדבר', 'A puppy mascot speaking')} />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('גור כלבים, בעברית', 'Puppy mascot, in Hebrew')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/agent/style-real.mp4" poster="/agent/style-real.jpg" ratio="4/5" label={pick('מגיש מציאותי בבדיקה חיה', 'Realistic presenter, live test')} />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('מגיש מציאותי, בדיקה חיה', 'Realistic presenter, live test')}</figcaption>
          </figure>
        </div>
      </Section>

      {/* she acts + proof videos */}
      <Section id="proof">
        <Eyebrow>{pick('מה היא עושה', 'What she does', 'What she does')}</Eyebrow>
        <H2>{pick('לא רק מדברת. עושה.', 'She does not just talk. She acts.')}</H2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ACTIONS.map(({ icon: Icon, ...a }) => (
            <li key={a.en.t} className="rounded-3xl border border-ink/10 bg-white/[0.03] p-6">
              <Icon className="h-6 w-6 text-live-a" aria-hidden />
              <h3 className="mt-3 text-lg font-bold">{a[L].t}</h3>
              <p className="mt-2 leading-relaxed text-ink/70">{a[L].d}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14 grid gap-8 md:grid-cols-2">
          <figure>
            <AdVideo src="/site/agent-ad.mp4" poster="/site/agent-ad.jpg" ratio="16/9" tag={pick('בדיקה מוקלטת', 'Recorded test')} label={pick('קישור קנייה, תשובה לתגובה, תור ביומן וליד', 'Buy link, comment reply, booking and a lead')} />
            <figcaption className="mt-3 leading-relaxed text-ink/70">
              {pick('לא רק מנחה: קישור קנייה, תשובה לתגובה, תור ביומן ושמירת ליד.', 'Not just a host: a buy link, a comment reply, a booking and a saved lead.')}
            </figcaption>
          </figure>
          <figure>
            <AdVideo src="/site/tools-showcase.mp4" poster="/site/tools-showcase.jpg" ratio="16/9" tag={pick('בדיקה מוקלטת', 'Recorded test')} label={pick('חמישה כלים פועלים בבת אחת', 'Five tools working at once')} />
            <figcaption className="mt-3 leading-relaxed text-ink/70">
              {pick('חמישה כלים בבת אחת: קישור, ליד לגיליון, תור ליומן, עדכון לבעל העסק ותשלום. מתוך שני לייבים פרטיים לבדיקה.', 'Five tools at once: link, lead to a sheet, booking, owner update and payment. From two private test lives.')}
            </figcaption>
          </figure>
        </div>
      </Section>

      {/* live proof */}
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-[0.8fr_1.2fr]">
          <AdVideo
            src={pick('/site/live-proof-he.mp4', '/site/live-proof-en.mp4', '/site/live-proof-th.mp4')}
            poster={pick('/site/live-proof-he.jpg', '/site/live-proof-en.jpg', '/site/live-proof-th.jpg')}
            tag={pick('שידור חי אמיתי', 'Real live')}
            label={pick('יוטיוב ופייסבוק לייב, 30.10.2026: הצ׳אט בוחר את הסוף', 'YouTube and Facebook live, 30.10.2026: the chat picks the ending')}
            className="mx-auto w-full max-w-[300px]"
          />
          <div>
            <Eyebrow>{pick('לייב אמיתי', 'A real live', 'A real live')}</Eyebrow>
            <H2>{pick('הצ׳אט בחר. ה־AI עשה את זה בשידור.', 'The chat chose. The AI did it on air.')}</H2>
            <Lead>
              {pick(
                'ביוטיוב ובפייסבוק, 30.10.2026. צופה כתב בצ׳אט אדום או כחול, והמנחה ביצע. אותה דמות, שתי פלטפורמות, שני סופים, בלי עריכה בשידור.',
                'On YouTube and Facebook, 30.10.2026. A viewer typed red or blue in the chat, and the host did it. Same character, two platforms, two endings, nothing edited on air.'
              )}
            </Lead>
            <Link to="/live" className="mt-6 inline-flex items-center gap-2 font-bold text-live-a">
              {pick('לכל הקליפים מהלייב', 'See all the live clips', 'See all the live clips')} <Arrow />
            </Link>
          </div>
        </div>
      </Section>

      {/* short reels */}
      <Section>
        <Eyebrow>{pick('סרטונים קצרים', 'Short videos', 'Short videos')}</Eyebrow>
        <H2>{pick('חצי דקה, והבנתם', 'Half a minute, and you get it')}</H2>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
          {REELS[L].map(r => (
            <figure key={r.id}>
              <AdVideo src={`/ads/${r.id}.mp4`} poster={`/ads/${r.id}.jpg`} label={r.label} />
              <figcaption className="mt-3 text-sm text-ink/60">{r.label}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-6 text-xs text-ink/45">
          {pick('אתרי העסקים בסרטונים הם המחשה. מחירי מתחרים לפי מחירון שפורסם, אוק׳ 2026.', 'The business sites in the videos are illustrations. Competitor prices are published list prices, Oct 2026.')}
        </p>
      </Section>

      {/* lab */}
      <Section id="lab">
        <div className="grid items-center gap-10 rounded-[28px] border border-ink/12 bg-white/[0.03] p-7 md:grid-cols-[1.2fr_0.8fr] md:p-12">
          <div>
            <Eyebrow>{pick('המעבדה שלנו', 'Our lab', 'Our lab')}</Eyebrow>
            <H2>{pick('אנחנו בונים דברים שעוד אין', 'We build things that do not exist yet')}</H2>
            <Lead>
              {pick(
                'מורה AI לריקוד שרואה את הילד דרך המצלמה ומגיבה בזמן אמת. סיפורים לילדים עם דמויות AI שמקשיבות ועונות. רוצים משהו כזה למוצר שלכם? בואו נדבר.',
                'An AI dance teacher who sees the child through the camera and reacts in real time. Kids stories with AI characters that listen and answer. Want one for your product? Talk to us.'
              )}
            </Lead>
            <Link to="/lab" className="mt-6 inline-flex items-center gap-2 font-bold text-live-a">
              {pick('למעבדה', 'Visit the lab', 'Visit the lab')} <Arrow />
            </Link>
          </div>
          <AdVideo src="/videos/lab-stories.mp4" poster="/videos/lab-stories.jpg" label={pick('סיפורים שמקשיבים', 'Stories that listen')} tag={pick('מחקר ופיתוח', 'R&D')} className="mx-auto w-full max-w-[260px]" />
        </div>
      </Section>

      {/* how it works */}
      <section id="how" className="mx-auto max-w-[1120px] scroll-mt-24 px-5 pt-16 pb-24">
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
        <Disclosure>
          {pick(
            'העוזרות והמנחות באתר הן בינה מלאכותית, והן אומרות זאת לכל מבקר. כל סרטון מסומן: חנות הדגמה, בדיקה מוקלטת או שידור חי אמיתי.',
            'The assistants and hosts on this site are artificial intelligence, and they tell every visitor so. Every video is labeled: demo store, recorded test or real live.'
          )}
        </Disclosure>
      </section>
      {/* contact + follow */}
      <section id="contact" className="mx-auto max-w-[1120px] scroll-mt-24 px-5 pb-24">
        <div className="rounded-[28px] border border-ink/10 bg-white/[0.03] p-8 text-center md:p-12">
          <h2 className="text-3xl font-extrabold md:text-4xl">{pick('בואו נדבר', "Let's talk", "Let's talk")}</h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-lg leading-relaxed text-ink/70">
            {pick(
              'ספרו לנו על העסק שלכם ונראה לכם איך זה ייראה אצלכם. ועקבו אחרינו לדמו חדשים כל שבוע.',
              'Tell us about your business and we will show you how it would look for you. And follow us for new demos every week.',
              'Tell us about your business and we will show you how it would look for you. And follow us for new demos every week.'
            )}
          </p>
          <div className="mt-8 flex justify-center">
            <WaButton
              text={pick('היי רפאל, ראיתי את האתר ואשמח לשמוע עוד. העסק שלי: ', 'Hi Refael, I saw the site and want to hear more. My business: ', 'Hi Refael, I saw the site and want to hear more. My business: ')}
              label={pick('דברו איתנו בוואטסאפ', 'Talk to us on WhatsApp', 'Talk to us on WhatsApp')}
              source="home_contact"
            />
          </div>
          <p className="mt-8 text-sm font-semibold text-ink/60">{pick('עקבו אחרינו', 'Follow us', 'Follow us')}</p>
          <div className="mt-3 flex justify-center"><SocialLinks size="md" /></div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default Index;
