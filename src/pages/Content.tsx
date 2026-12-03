import { Check, X, PenLine, UserRound, Mic, Captions, RectangleVertical, RefreshCw, ShoppingBag, GraduationCap, Briefcase } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import WaButton from '@/components/site/WaButton';
import { Eyebrow, H2, Lead, Section, Disclosure, Question } from '@/components/site/kit';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';

/**
 * /content — done-for-you AI avatar video for brands (Dec 2026).
 * Offer: buy 1 to 2 hours of finished AI presenter video, one-time fee.
 * HeyGen facts are from heygen.com/pricing, checked 2 Dec 2026. Re-check before changing them.
 * Price is marked QUESTION until Refael confirms it.
 */

const SECTIONS = [
  { href: '#samples', he: 'דוגמאות', en: 'Samples', th: 'Samples' },
  { href: '#included', he: 'מה כלול', en: "What's included", th: "What's included" },
  { href: '#compare', he: 'השוואה', en: 'Compare', th: 'Compare' },
  { href: '#price', he: 'מחיר', en: 'Price', th: 'Price' },
];

const WA_TEXT = {
  he: 'היי רפאל, אני רוצה תוכן וידאו עם מגיש AI. המותג שלי: ',
  en: 'Hi Refael, I want AI presenter videos for my brand. My brand: ',
};

const INCLUDED = [
  { icon: PenLine, he: 'עזרה בתסריט: אנחנו כותבים, אתם מאשרים', en: 'Script help: we write, you approve' },
  { icon: UserRound, he: 'מגיש מהספרייה, או הדמות והקול שלכם (בהסכמה בכתב)', en: 'A stock presenter, or your own look and voice (with written consent)' },
  { icon: Mic, he: 'קול משובט וסנכרון שפתיים מלא, בעברית ובאנגלית', en: 'Cloned voice and full lip-sync, in Hebrew and English' },
  { icon: Captions, he: 'כתוביות על המסך', en: 'Subtitles on screen' },
  { icon: RectangleVertical, he: 'גרסה לאורך לרילס וגרסה לרוחב לאתר וליוטיוב', en: 'Vertical cuts for reels and horizontal cuts for your site and YouTube' },
  { icon: RefreshCw, he: 'סבבי תיקונים', en: 'Revision rounds' },
];

const USES = [
  {
    icon: ShoppingBag,
    he: { t: 'חנויות אונליין', d: 'סרטון הסבר לכל מוצר: מה זה, למי זה מתאים ואיך משתמשים.' },
    en: { t: 'E-commerce brands', d: 'An explainer for every product: what it is, who it is for and how to use it.' },
  },
  {
    icon: GraduationCap,
    he: { t: 'קורסים', d: 'שיעורים, פתיחים וסיכומים בלי לעמוד מול מצלמה.' },
    en: { t: 'Courses', d: 'Lessons, intros and recaps, without standing in front of a camera.' },
  },
  {
    icon: Briefcase,
    he: { t: 'B2B', d: 'הצגת שירות, הדרכת לקוחות ועובדים, ותוכן ללינקדאין.' },
    en: { t: 'B2B', d: 'Service explainers, customer and staff training, and LinkedIn content.' },
  },
];

type Row = { he: string; en: string; them: { he: string; en: string }; us: { he: string; en: string } };

const ROWS: Row[] = [
  {
    he: 'מה זה', en: 'What it is',
    them: { he: 'כלי בשירות עצמי ליצירת סרטוני AI', en: 'A self-serve AI video tool' },
    us: { he: 'שירות: אנחנו מפיקים בשבילכם', en: 'A service: we make it for you' },
  },
  {
    he: 'מי עושה את העבודה', en: 'Who does the work',
    them: { he: 'אתם: תסריט, בחירת אווטאר, עריכה ורינדור', en: 'You: script, avatar, editing and rendering' },
    us: { he: 'אנחנו: כותבים, מפיקים, בודקים ושולחים', en: 'We do: write, generate, check and deliver' },
  },
  {
    he: 'איך משלמים', en: 'How you pay',
    them: {
      he: 'מנוי חודשי או שנתי. מסלולים בתשלום מ־29$ לחודש (Creator), Pro ב־49$, Business ב־149$ ועוד 20$ למשתמש',
      en: 'A monthly or yearly subscription. Paid plans from $29 a month (Creator), Pro $49, Business $149 plus $20 a seat',
    },
    us: { he: 'תשלום חד־פעמי לכל הכמות', en: 'One payment for the whole batch' },
  },
  {
    he: 'מה מקבלים', en: 'What you get',
    them: { he: 'קרדיטים חודשיים לשימוש בכלי', en: 'Monthly credits to use in the tool' },
    us: { he: 'קבצי MP4 מוכנים, לאורך ולרוחב, עם כתוביות', en: 'Finished MP4 files, vertical and horizontal, with subtitles' },
  },
  {
    he: 'שפות', en: 'Languages',
    them: { he: 'מעל 175 שפות לפי האתר שלהם', en: '175+ languages, per their site' },
    us: { he: 'עברית ואנגלית. כל קליפ בעברית נבדק באוזן לפני שהוא יוצא', en: 'Hebrew and English. Every Hebrew clip is checked by ear before it goes out' },
  },
  {
    he: 'מה צריך ללמוד', en: 'What you need to learn',
    them: { he: 'את הכלי', en: 'The tool' },
    us: { he: 'כלום', en: 'Nothing' },
  },
  {
    he: 'מתאים ל', en: 'Best for',
    them: { he: 'צוות שרוצה להפיק סרטונים בעצמו, באופן קבוע', en: 'Teams who want to make videos in-house, often' },
    us: { he: 'מותג שרוצה שנה של תוכן מוכן, בלי כלי חדש', en: 'Brands that want a year of finished clips, with no new tool' },
  },
];

const STEPS = [
  { he: 'שולחים לנו בוואטסאפ את המוצרים או הנושאים.', en: 'Send us your products or topics on WhatsApp.' },
  { he: 'אנחנו כותבים תסריטים, ואתם מאשרים.', en: 'We write the scripts. You approve them.' },
  { he: 'אנחנו מפיקים, בודקים שפתיים וקול, ושולחים קבצי MP4 בחבילות.', en: 'We generate, check lips and voice, and send the MP4 files in batches.' },
];

const Content = () => {
  const { isHebrew, pick } = useT();
  const L = isHebrew ? 'he' : 'en';
  useSeo({ path: '/content' });
  const cta = (source: string) => (
    <WaButton text={WA_TEXT[L]} label={pick('בקשו דוגמה למותג שלכם', 'Ask for a sample for your brand', 'Ask for a sample for your brand')} source={source} />
  );

  return (
    <SiteLayout sections={SECTIONS} whatsappMessage={WA_TEXT[L]}>
      {/* hero */}
      <section className="mx-auto grid max-w-[1120px] items-center gap-12 px-5 pt-28 pb-14 md:grid-cols-[1.2fr_0.8fr] md:pt-36">
        <div>
          <Eyebrow>{pick('תוכן וידאו AI למותגים', 'AI video content for brands', 'AI video content for brands')}</Eyebrow>
          <h1 className="mt-4 text-[2.3rem] font-extrabold leading-[1.1] md:text-[3.3rem]">
            {pick('שנה של סרטונים עם מגיש AI. ', 'A year of AI presenter videos. ', 'A year of AI presenter videos. ')}
            <span className="text-live-gradient">{pick('אנחנו עושים הכל.', 'We do the work.', 'We do the work.')}</span>
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ink/75">
            {pick(
              'לא צריך ללמוד שום כלי. אנחנו כותבים, מפיקים ושולחים לכם קבצי MP4 מוכנים: מגיש מדבר עם קול משובט וסנכרון שפתיים מלא, בעברית ובאנגלית.',
              'You do not need to learn any tool. We write, generate and deliver finished MP4 files to you: a talking presenter with a cloned voice and full lip-sync, in Hebrew and English.'
            )}
          </p>
          <p className="mt-4 max-w-[52ch] leading-relaxed text-ink/65">
            {pick(
              'קונים שעה או שעתיים של תוכן מוגמר, בתשלום אחד. שעה אחת היא בערך 120 קליפים של 30 שניות: שניים או שלושה בשבוע, לשנה שלמה.',
              'Buy one or two hours of finished content, with one payment. One hour is about 120 clips of 30 seconds: two or three a week, for a whole year.'
            )}
          </p>
          <div className="mt-8">{cta('content_hero')}</div>
        </div>
        <AdVideo
          src={pick('/media/maya_speaking_he-v2.mp4', '/media/maya_speaking_en-v2.mp4')}
          poster="/media/maya_speaking_poster.jpg"
          prio={3}
          tag={pick('נוצר ב־AI', 'Made with AI')}
          label={pick('מגישה AI מדברת בעברית', 'An AI presenter speaking English')}
          className="mx-auto w-full max-w-[300px]"
        />
      </section>

      {/* samples */}
      <Section id="samples">
        <Eyebrow>{pick('דוגמאות', 'Samples', 'Samples')}</Eyebrow>
        <H2>{pick('ככה זה נראה', 'What it looks like')}</H2>
        <Lead>{pick('לחצו על הרמקול כדי לשמוע. כל הדמויות והקולות כאן נוצרו ב־AI.', 'Tap the speaker to hear it. Every character and voice here is made with AI.')}</Lead>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
          <figure>
            <AdVideo src="/chars/lia.mp4" poster="/chars/lia.jpg" ratio="4/5" label="Animated presenter, Hebrew" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('מגישה מונפשת, בעברית', 'Animated presenter, in Hebrew')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/chars/momo.mp4" poster="/chars/momo.jpg" ratio="4/5" label="A creature mascot speaking Hebrew" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('דמות מותג, בעברית', 'Mascot character, in Hebrew')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/ads/reel-4-any-business-he.mp4" poster="/ads/reel-4-any-business-he.jpg" label="סרטון שירות בעברית" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('סרטון שירות, בעברית', 'Service video, in Hebrew')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/chars/bolt.mp4" poster="/chars/bolt.jpg" ratio="4/5" label="A robot presenter speaking Hebrew" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('מגיש רובוט, בעברית', 'Robot presenter, in Hebrew')}</figcaption>
          </figure>
        </div>
      </Section>

      {/* who it is for */}
      <Section>
        <Eyebrow>{pick('למי זה', 'Who it is for', 'Who it is for')}</Eyebrow>
        <H2>{pick('למותגים שצריכים הרבה וידאו', 'For brands that need a lot of video')}</H2>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {USES.map(({ icon: Icon, ...u }) => (
            <li key={u.en.t} className="rounded-3xl border border-ink/10 bg-white/[0.03] p-7">
              <Icon className="h-7 w-7 text-live-a" aria-hidden />
              <h3 className="mt-3 text-xl font-bold">{u[L].t}</h3>
              <p className="mt-2 leading-relaxed text-ink/70">{u[L].d}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* included */}
      <Section id="included">
        <Eyebrow>{pick('מה כלול', "What's included", "What's included")}</Eyebrow>
        <H2>{pick('אתם מקבלים קבצים מוכנים לפרסום', 'You get files ready to post')}</H2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {INCLUDED.map(({ icon: Icon, ...i }) => (
            <li key={i.en} className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/[0.03] p-5">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-live-a" aria-hidden />
              <span className="leading-relaxed">{i[L]}</span>
            </li>
          ))}
        </ul>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, idx) => (
            <li key={s.en} className="rounded-3xl border border-ink/10 bg-white/[0.03] p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-bold text-paper">{idx + 1}</span>
              <p className="mt-4 leading-relaxed text-ink/80">{s[L]}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* compare */}
      <Section id="compare">
        <Eyebrow>{pick('השוואה הוגנת', 'A fair comparison', 'A fair comparison')}</Eyebrow>
        <H2>{pick('כלי כמו HeyGen, או שאנחנו נעשה את זה בשבילכם?', 'A tool like HeyGen, or we do it for you?')}</H2>
        <Lead>
          {pick(
            'HeyGen הוא כלי טוב למי שרוצה להפיק בעצמו. אנחנו מתאימים למי שרוצה רק את הסרטונים.',
            'HeyGen is a good tool if you want to make videos yourself. We fit if you only want the videos.'
          )}
        </Lead>
        <div className="mt-10 overflow-x-auto rounded-3xl border border-ink/12">
          <table className="w-full min-w-[640px] text-start text-[0.98rem]">
            <thead>
              <tr className="border-b border-ink/12 bg-white/[0.04]">
                <th scope="col" className="p-4 text-start font-semibold text-ink/60"></th>
                <th scope="col" className="p-4 text-start font-bold">HeyGen</th>
                <th scope="col" className="p-4 text-start font-bold text-live-a">Refael.ai</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(r => (
                <tr key={r.en} className="border-b border-ink/8 last:border-0">
                  <th scope="row" className="p-4 text-start align-top font-semibold text-ink/70">{r[L]}</th>
                  <td className="p-4 align-top leading-relaxed text-ink/75">{r.them[L]}</td>
                  <td className="p-4 align-top leading-relaxed">{r.us[L]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink/45">
          {pick(
            'נתוני HeyGen מתוך heygen.com/pricing, נבדק ב־2.12.2026, ועשויים להשתנות. HeyGen הוא סימן מסחרי של בעליו. אין לנו קשר אליהם.',
            'HeyGen facts are from heygen.com/pricing, checked on 2 Dec 2026, and may change. HeyGen is a trademark of its owner. We are not connected to them.'
          )}
        </p>
      </Section>

      {/* price + cta */}
      <section id="price" className="mx-auto max-w-[820px] scroll-mt-24 px-5 pt-10 pb-24 text-center">
        <Eyebrow>{pick('מחיר', 'Price', 'Price')}</Eyebrow>
        <p className="mt-4 text-4xl font-extrabold md:text-5xl">
          {pick('מ־₪300', 'From ₪300')}
        </p>
        <p className="mt-3 text-lg text-ink/75">
          {pick('לכל שעה של וידאו מוגמר. תשלום חד־פעמי, בלי מנוי.', 'Per hour of finished video. One payment, no subscription.')}
          <Question>QUESTION: confirm price</Question>
        </p>
        <div className="mt-8 flex justify-center gap-6 text-ink/70">
          <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-live-a" aria-hidden />{pick('בלי ללמוד כלי', 'No tool to learn')}</span>
          <span className="inline-flex items-center gap-2"><X className="h-4 w-4 text-ink/50" aria-hidden />{pick('בלי מנוי חודשי', 'No monthly plan')}</span>
        </div>
        <div className="mt-10">{cta('content_bottom')}</div>
        <Disclosure>
          {pick(
            'המגישים והקולות בסרטונים נוצרים בבינה מלאכותית. נשתמש בפנים או בקול של אדם אמיתי רק בהסכמה שלו בכתב.',
            'The presenters and voices in these videos are made with artificial intelligence. We use a real person’s face or voice only with their written consent.'
          )}
        </Disclosure>
      </section>
    </SiteLayout>
  );
};

export default Content;
