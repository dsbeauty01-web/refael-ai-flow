import { Check } from 'lucide-react';
import { useT } from './i18n';
import FadeUp from './FadeUp';
import { WHATSAPP_URL } from '@/config/avatars';

/**
 * The online-store offer: the same assistant, pointed at a Shopify catalog.
 * Sits directly under the product hub so a visitor who just saw "a face in the
 * corner of your site" immediately sees the version that sells things.
 *
 * Deliberately silent on languages — the pitch here is products and checkout.
 */
const REEL = 'https://refael-widget.onrender.com/shop-reel.mp4';
const DEMO_STORE = 'https://refael-widget.onrender.com/shop';

const BENEFITS = [
  {
    he: 'מדברת עם קונים עם פנים וקול אמיתיים',
    en: 'Talks to shoppers with a real face and voice',
  },
  {
    he: 'מכירה את המוצרים וממליצה על הנכונים',
    en: 'Knows your products and recommends the right ones',
  },
  {
    he: 'מקשרת ישירות למוצר ולשלב התשלום',
    en: 'Links straight to the product and to checkout',
  },
  {
    he: 'עונה על שאלות משלוח, החזרות ומידות',
    en: 'Answers shipping, returns and size questions',
  },
  {
    he: 'מתריעה לכם כשמישהו רוצה לקנות או כשהיא לא יודעת לענות',
    en: 'Notifies you when someone wants to buy or asks something it can\u2019t answer',
  },
  {
    he: 'לוכדת את פרטי הקונים כלידים',
    en: 'Catches shopper details as leads',
  },
];

export default function OnlineStoreSection() {
  const { pick, tr, fontDisplay } = useT();

  return (
    <section id="online-stores" className="py-24 sm:py-32 px-5 bg-mist scroll-mt-16">
      <div className="max-w-[1160px] mx-auto grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
        {/* Copy */}
        <div>
          <FadeUp>
            <p className="text-[0.78rem] font-semibold tracking-[0.14em] uppercase text-live-a">
              {pick('חדש · חנויות אונליין', 'New · Online stores')}
            </p>
            <h2
              className={`mt-3 ${fontDisplay} text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.1] text-ink max-w-[22ch]`}
            >
              {pick('עוזרת מכירות AI עם פנים לחנות אונליין', 'AI sales assistant with a face for online stores')}
            </h2>
            <p className="mt-4 text-[1.05rem] text-muted-foreground max-w-[60ch] leading-[1.7]">
              {pick(
                'פרצוף מדבר בחנות שלכם שמכיר את המוצרים, ממליץ עליהם בקול ושולח קונים לשלב התשלום. מתחבר ל-Shopify.',
                'A talking face on your store that knows your products, recommends them by voice and sends shoppers to checkout. Connects to Shopify.'
              )}
            </p>
          </FadeUp>

          <FadeUp>
            <ul className="mt-8 space-y-3.5">
              {BENEFITS.map(b => (
                <li key={b.en} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 grid place-items-center w-6 h-6 rounded-full bg-live-a/12 shrink-0"
                    aria-hidden
                  >
                    <Check className="w-3.5 h-3.5 text-live-a" strokeWidth={3} />
                  </span>
                  <span className="text-[1rem] text-ink/85 leading-[1.55]">{tr(b)}</span>
                </li>
              ))}
            </ul>
          </FadeUp>

          <FadeUp>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center bg-live-gradient text-white font-semibold px-7 py-3.5 rounded-full text-[0.95rem] shadow-[0_10px_28px_-10px_rgba(0,184,217,0.55)] hover:brightness-110 transition-all"
              >
                {pick('נסו חינם בחנות שלכם', 'Try it free on your store')}
              </a>
              <a
                href={DEMO_STORE}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[0.95rem] font-semibold text-live-gradient hover:opacity-80 transition-opacity"
              >
                {pick('לחנות הדגמה חיה', 'See the live demo store')} →
              </a>
            </div>
          </FadeUp>
        </div>

        {/* The reel: vertical, so it keeps its own shape on every screen */}
        <FadeUp>
          <div className="w-full max-w-[360px] mx-auto">
            <div className="surface overflow-hidden">
              <video
                src={REEL}
                controls
                playsInline
                muted
                preload="metadata"
                className="block w-full max-h-[640px] object-contain bg-black"
              />
            </div>
            <p className="mt-3 text-[0.85rem] text-muted-foreground leading-relaxed text-center">
              {pick(
                'שיחה אמיתית בחנות הדגמה (קטלוג לדוגמה של Shopify). מסך התשלום בקליפ הוא הדגמה.',
                'Real session on a demo store (Shopify sample catalog). The checkout screen in the clip is a mock-up.'
              )}
            </p>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
