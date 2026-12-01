import { BarChart3, Code2, MessageSquareText, MousePointerClick, PackageSearch, Phone, ShoppingCart, Hand } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import WaButton from '@/components/site/WaButton';
import { FaqList } from '@/components/site/blocks';
import { useSeo } from '@/components/site/Seo';

/**
 * /stores — flagship: the AI shop assistant for online stores (English first, Hebrew later).
 * Offer (Refael, 2026-12-01): free 14-day pilot, then $69 / ₪249 a month.
 * Copy rules: "demo store" only, no client names, no alerts by phone/WhatsApp (owner page only),
 * no stock counts, no result numbers. Allowed numbers: typed ~1-1.6 s, spoken ~4 s, full catalog, 6 h refresh.
 */

const WA_TEXT = 'Hi Refael, I want the free 14-day pilot for my store. My store link: ';

const FEATURES = [
  {
    icon: Hand,
    title: 'She says hi first',
    text: 'A shopper lands on your page and she greets them with a short hello and an offer to help. No hunting for a chat bubble.',
    video: 'store-hi-first',
  },
  {
    icon: MessageSquareText,
    title: 'Shoppers ask out loud',
    text: 'By voice or by text. She answers from your catalog and shows real product cards with the price and the sizes. A typed answer comes back in about 1 to 1.6 seconds, a spoken one in about 4.',
    video: 'store-ask',
  },
  {
    icon: ShoppingCart,
    title: 'One tap to cart',
    text: 'The shopper taps a card and the product goes into your own cart. Checkout stays your store\'s own checkout, nothing changes there.',
    video: 'store-cart',
  },
  {
    icon: PackageSearch,
    title: 'Where\'s my order?',
    text: 'The shopper types the order number and gets the carrier, the expected date and the tracking link on the spot, instead of writing to you.',
    video: 'store-order',
  },
  {
    icon: Phone,
    title: 'Never loses a lead',
    text: 'When a shopper is not ready to buy, she asks for a phone number. You see it on your owner page.',
    video: 'store-lead',
  },
] as const;

const SECTIONS = [
  { href: '#features', he: 'What she does', en: 'What she does', th: 'What she does' },
  { href: '#owner', he: 'Owner page', en: 'Owner page', th: 'Owner page' },
  { href: '#pricing', he: 'Price', en: 'Price', th: 'Price' },
];

const COUNTERS = ['Conversations', 'Cards shown', 'Cart clicks', 'Checkouts', 'Leads'];

const FAQ_EN = [
  { q: 'Is it AI?', a: 'Yes, and she says so. Shoppers are told they are talking to an AI shop assistant.' },
  { q: 'Which languages?', a: 'English and Hebrew.' },
  { q: 'Does it invent prices?', a: 'No. She only uses your catalog and your store policies. If something is not there, she says she does not know.' },
  { q: 'What does it cost after the pilot?', a: '$69 a month (₪249). The 14-day pilot is free.' },
  { q: 'What do I need to install?', a: 'One line of code on your Shopify store. No app to install. She reads your whole catalog by herself and refreshes it every 6 hours.' },
];

const FAQ = FAQ_EN.map(({ q, a }) => ({ q: { he: q, en: q, th: q }, a: { he: a, en: a, th: a } }));

function Cta({ source }: { source: string }) {
  return <WaButton text={WA_TEXT} label="Free 14-day pilot for your store" source={source} />;
}

/** Video files live in public/videos/ (cut from the Dec 2026 demo store ads). */
const v = (name: string) => ({ src: `/videos/${name}.mp4`, poster: `/videos/${name}.jpg` });

const Stores = () => {
  useSeo({ path: '/stores' });
  return (
    <SiteLayout whatsappMessage={WA_TEXT} sections={SECTIONS}>
      <div dir="ltr" lang="en" className="font-english text-left">
        {/* hero */}
        <section className="mx-auto grid max-w-[1120px] items-center gap-12 px-5 pt-28 pb-16 md:grid-cols-[1.1fr_0.9fr] md:pt-36">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ink/55">For online stores · AI shop assistant</p>
            <h1 className="mt-4 font-display-en text-[2.5rem] font-extrabold leading-[1.08] md:text-[3.6rem]">
              Your store's best salesperson, <span className="text-live-gradient">right on the page.</span>
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ink/75">
              A live AI face on your product pages. She greets shoppers, answers out loud from your catalog, shows the
              right product with its price and size, and puts it in the cart with one tap.
            </p>
            <div className="mt-8">
              <Cta source="stores_hero" />
            </div>
            <p className="mt-3 text-sm text-ink/55">14 days free. Then $69 a month (₪249). Cancel with one message.</p>
          </div>
          <AdVideo
            {...v('store-long')}
            label="59 second ad: an AI shop assistant on a demo store greets a shopper, answers, shows products and adds to cart"
            prio={3}
            tag="Demo store"
            className="mx-auto w-full max-w-[340px]"
          />
        </section>

        {/* features */}
        <section id="features" className="mx-auto max-w-[1120px] scroll-mt-20 space-y-20 px-5 py-16">
          {FEATURES.map(({ icon: Icon, title, text, video }, i) => (
            <div
              key={title}
              className={`grid items-center gap-10 md:grid-cols-2 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}
            >
              <div>
                <Icon className="h-8 w-8 text-ink/70" aria-hidden />
                <h2 className="mt-4 font-display-en text-3xl font-extrabold md:text-4xl">{title}</h2>
                <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-ink/75">{text}</p>
              </div>
              <AdVideo {...v(video)} label={`${title}: short ad on a demo store`} tag="Demo store" className="mx-auto w-full max-w-[280px]" />
            </div>
          ))}
        </section>

        {/* owner page */}
        <section id="owner" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-16">
          <div className="rounded-[28px] border border-ink/12 bg-white/[0.03] p-8 md:p-12">
            <BarChart3 className="h-8 w-8 text-ink/70" aria-hidden />
            <h2 className="mt-4 font-display-en text-3xl font-extrabold md:text-4xl">Your owner page</h2>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink/75">
              Every question shoppers asked, every lead and every add-to-cart, in one place. You see what people want
              and what she answered.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {COUNTERS.map(c => (
                <li key={c} className="rounded-2xl border border-ink/10 bg-paper px-4 py-5 text-center">
                  <MousePointerClick className="mx-auto h-5 w-5 text-ink/50" aria-hidden />
                  <span className="mt-2 block text-[0.95rem] font-semibold">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* install */}
        <section className="mx-auto max-w-[820px] px-5 py-16 text-center">
          <Code2 className="mx-auto h-8 w-8 text-ink/70" aria-hidden />
          <h2 className="mt-4 font-display-en text-3xl font-extrabold md:text-4xl">Works with Shopify. One line of code.</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink/75">
            She reads your whole catalog by herself, no app to install, and refreshes it every 6 hours.
          </p>
        </section>

        {/* faq (holds the price; the header Pricing link lands here) */}
        <section id="pricing" className="mx-auto max-w-[820px] scroll-mt-20 px-5 py-16">
          <h2 className="mb-8 text-center font-display-en text-3xl font-extrabold md:text-4xl">Questions</h2>
          <FaqList items={FAQ} />
        </section>

        {/* cta */}
        <section className="mx-auto max-w-[820px] px-5 pt-8 pb-24 text-center">
          <h2 className="font-display-en text-3xl font-extrabold md:text-4xl">Try her on your store for 14 days, free.</h2>
          <p className="mt-3 text-lg text-ink/70">Send your store link on WhatsApp. We set it up.</p>
          <div className="mt-8">
            <Cta source="stores_bottom" />
          </div>
          <p className="mt-8 text-xs leading-relaxed text-ink/45">
            Your AI shop assistant is artificial intelligence and tells shoppers so. Videos show a demo store.
          </p>
        </section>
      </div>
    </SiteLayout>
  );
};

export default Stores;
