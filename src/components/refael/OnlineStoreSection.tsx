import { Check } from 'lucide-react';
import { useT } from './i18n';
import FadeUp from './FadeUp';
import { WHATSAPP_URL } from '@/config/avatars';

/**
 * One product, two versions: the round live-face widget that sits in the corner
 * of a website. This section shows both side by side — the services version and
 * the online-store version — right under the section that presents the assistant
 * for clinics and businesses.
 *
 * Deliberately silent on languages and on any store platform name: the pitch
 * here is the face, the voice and what it does with them.
 */
const SHOP_STILL = 'https://refael-widget.onrender.com/shop-still.jpg';
/** Frame pulled from the demo clip, used only if the still above isn't served yet. */
const SHOP_STILL_FALLBACK = '/site/shop-still-fallback.jpg';
const DEMO_STORE = 'https://refael-widget.onrender.com/shop';

const SERVICE_POINTS = [
  { he: 'עונה על שאלות בקול', en: 'Answers questions by voice' },
  { he: 'קובעת שיחות ולוכדת פרטים', en: 'Books calls and takes details' },
  { he: 'שולחת אליכם לידים ולוואטסאפ', en: 'Sends leads to you and WhatsApp' },
];

const STORE_POINTS = [
  { he: 'ממליצה על מוצרים בקול', en: 'Recommends products by voice' },
  { he: 'עונה על משלוח, החזרות ומידות', en: 'Answers shipping, returns and sizes' },
  { he: 'מקשרת למוצר ולשלב התשלום', en: 'Links to the product and to checkout' },
  {
    he: 'מתריעה כשקונה רוצה לקנות או כשהיא לא יודעת לענות',
    en: 'Alerts you when a shopper wants to buy or asks something it can\u2019t answer',
  },
];

const cardCls = 'surface h-full flex flex-col p-7 sm:p-8';
const titleCls = 'text-[1.3rem] font-bold text-ink leading-tight';
const lineCls = 'mt-2 text-[1rem] text-muted-foreground leading-[1.65]';
const listCls = 'mt-6 space-y-3';
const actionsCls = 'mt-8 flex flex-wrap items-center gap-x-6 gap-y-3';
const primaryCls =
  'inline-flex items-center bg-live-gradient text-white font-semibold px-7 py-3.5 rounded-full text-[0.95rem] shadow-[0_10px_28px_-10px_rgba(0,184,217,0.55)] hover:brightness-110 transition-all';
const linkCls = 'text-[0.95rem] font-semibold text-live-gradient hover:opacity-80 transition-opacity';

function Points({ items }: { items: { he: string; en: string }[] }) {
  const { tr } = useT();
  return (
    <ul className={listCls}>
      {items.map(p => (
        <li key={p.en} className="flex items-start gap-3">
          <span
            className="mt-0.5 grid place-items-center w-6 h-6 rounded-full bg-live-a/12 shrink-0"
            aria-hidden
          >
            <Check className="w-3.5 h-3.5 text-live-a" strokeWidth={3} />
          </span>
          <span className="text-[1rem] text-ink/85 leading-[1.55]">{tr(p)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function OnlineStoreSection() {
  const { pick, fontDisplay } = useT();

  return (
    <section id="online-stores" className="py-24 sm:py-32 px-5 bg-mist scroll-mt-16">
      <div className="max-w-[1160px] mx-auto">
        <FadeUp>
          <h2
            className={`${fontDisplay} text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.1] text-ink max-w-[22ch]`}
          >
            {pick('אותה פנים חיה בפינת האתר, בשתי גרסאות', 'One live face widget, two versions')}
          </h2>
        </FadeUp>

        <div className="mt-14 grid gap-6 lg:grid-cols-2 items-start">
          {/* Version 1: services and bookings */}
          <FadeUp>
            <div className={cardCls}>
              <h3 className={titleCls}>
                {pick('לשירותים ותורים', 'For services and bookings')}
              </h3>
              <p className={lineCls}>
                {pick('קליניקות, סטודיו ועסקי שירות.', 'Clinics, studios and service businesses.')}
              </p>

              <Points items={SERVICE_POINTS} />

              <div className={actionsCls}>
                <a href="#products" className={primaryCls}>
                  {pick('לראות איך זה עובד', 'See how it works')}
                </a>
              </div>
            </div>
          </FadeUp>

          {/* Version 2: online stores */}
          <FadeUp className="h-full">
            <div className={cardCls}>
              <h3 className={titleCls}>{pick('לחנויות אונליין', 'For online stores')}</h3>
              <p className={lineCls}>
                {pick(
                  'אותה פנים עגולה, בתוספת המוצרים שלכם.',
                  'The same round face, plus your products.'
                )}
              </p>

              <Points items={STORE_POINTS} />

              <figure className="mt-7">
                <img
                  src={SHOP_STILL}
                  onError={e => {
                    const img = e.currentTarget;
                    if (img.dataset.fallback) return;
                    img.dataset.fallback = '1';
                    img.src = SHOP_STILL_FALLBACK;
                  }}
                  alt="Demo store with the live face widget in the corner"
                  loading="lazy"
                  className="block w-full max-h-[420px] object-cover rounded-[16px] border border-ink/10"
                />
                <figcaption className="mt-3 text-[0.85rem] text-muted-foreground leading-relaxed">
                  {pick('חנות הדגמה עם מוצרים לדוגמה.', 'Demo store with sample products.')}
                </figcaption>
              </figure>

              <div className={actionsCls}>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryCls}
                >
                  {pick('נסו חינם בחנות שלכם', 'Try it free on your store')}
                </a>
                <a href={DEMO_STORE} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  {pick('לחנות הדגמה', 'See the demo store')} →
                </a>
              </div>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
