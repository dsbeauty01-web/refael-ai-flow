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
    he: 'מכיר את המוצרים שלכם (קטלוג, מחירים, מלאי)',
    en: 'Knows your products (catalog, prices, stock)',
  },
  {
    he: 'ממליץ על הפריטים הנכונים',
    en: 'Recommends the right items',
  },
  {
    he: 'מקשר ישירות למוצר',
    en: 'Links straight to the product',
  },
  {
    he: 'עונה על מידות, משלוחים והחזרות מתוך המידע של החנות',
    en: 'Answers sizes, shipping and returns from your store facts',
  },
  {
    he: 'שולח קונים לשלב התשלום בלחיצה אחת',
    en: 'Sends shoppers to checkout with one tap',
  },
  {
    he: 'לוכד ליד כשאין לו את התשובה',
    en: "Catches leads when it doesn't know the answer",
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
              {pick('עוזרת קניות AI לחנות אונליין', 'An AI shopping assistant for your online store')}
            </h2>
            <p className="mt-4 text-[1.05rem] text-muted-foreground max-w-[60ch] leading-[1.7]">
              {pick(
                'היא מכירה את המוצרים שלכם, עונה לקונים תוך שניות ושולחת אותם לשלב התשלום. עובד עם Shopify.',
                'It knows your products, answers shoppers in seconds and sends them to checkout. Works with Shopify.'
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
