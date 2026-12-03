import { Link2, Dices, Gift, Tag as TagIcon, CircleDot, MessageSquareText, Mic, UserPlus, Hand, Languages, Users, Gavel } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import WaButton from '@/components/site/WaButton';
import ChannelLogos from '@/components/site/ChannelLogos';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';
import { Eyebrow, H2, Lead } from '@/components/site/kit';

/**
 * /live — AI live selling, merged from /live-selling and /maya.html (Dec 2026).
 * Part 1: the AI host runs the live alone (professor clips). Part 2: AI co-host next to you.
 * Offer: a free pilot live. Copy rules: no character names, say "live test" (not "viewers"),
 * no alerts by phone/WhatsApp, no result numbers.
 */

const LIVE_SECTIONS = [
  { href: '#host', he: 'מנחה לבד', en: 'AI host', th: 'AI host' },
  { href: '#voices', he: 'עברית ואנגלית', en: 'English & Hebrew', th: 'English & Hebrew' },
  { href: '#clips', he: 'קליפים', en: 'Clips', th: 'Clips' },
  { href: '#cohost', he: 'מנחה שותפה', en: 'Co-host', th: 'Co-host' },
  { href: '#games', he: 'משחקים בלייב', en: 'Live Games', th: 'Live Games' },
];

const WA_TEXT = {
  he: 'היי רפאל, אני רוצה לייב פיילוט חינם עם מנחה AI. מה אני מוכר/ת: ',
  en: 'Hi Refael, I want a free pilot live with an AI host. What I sell: ',
};

const HOST_POINTS = [
  { icon: Mic, he: 'מריץ את הלייב לבד', en: 'Runs the live on her own' },
  { icon: MessageSquareText, he: 'עונה לתגובות בשם, בקול', en: 'Answers comments by name, out loud' },
  { icon: Link2, he: 'זורק את קישור הקנייה בצ׳אט', en: 'Drops the buy link in the chat' },
  { icon: UserPlus, he: 'אוסף לידים בזמן הלייב', en: 'Takes leads during the live' },
];

const COHOST_POINTS = [
  { icon: Hand, he: 'נכנסת לפריים, מחווה ומצביעה', en: 'Walks in, gestures and points' },
  { icon: MessageSquareText, he: 'עונה לצ׳אט לידכם בזמן שאתם מדברים', en: 'Answers the chat next to you while you talk' },
  { icon: Languages, he: 'בעברית ובאנגלית', en: 'In English and Hebrew' },
];


/** Restored from /live-selling (Nov 2026). Every clip keeps its true tag: real live, live test or pre-recorded. */
type Tag = 'real' | 'test' | 'prerec';
const GALLERY: { src: string; poster: string; tag: Tag; he: { t: string; d: string }; en: { t: string; d: string } }[] = [
  {
    src: '/site/maya-live-test.mp4', poster: '/site/maya-live-test.jpg', tag: 'test',
    he: { t: 'פותחת את התיק', d: 'מבקשים לראות את התיק מקרוב. היא עונה בשם, בקול, ופותחת אותו.' },
    en: { t: 'Opens the bag', d: 'Someone asks to see the bag up close. She answers by name, out loud, and opens it.' },
  },
  {
    src: '/site/daniel-live-test.mp4', poster: '/site/daniel-live-test.jpg', tag: 'test',
    he: { t: 'אוזניות', d: 'צופה כותב ״תשים אחת באוזן״, והוא עונה בשם ומראה.' },
    en: { t: 'Earbuds', d: 'A viewer types "put one in your ear". He answers by name and shows it.' },
  },
  {
    src: '/site/nova-live-test.mp4', poster: '/site/nova-live-test.jpg', tag: 'test',
    he: { t: 'ערכת מדע לילדים', d: 'דמות מונפשת מציגה ערכה ומקרבת אותה למצלמה כשמבקשים.' },
    en: { t: 'Kids science kit', d: 'An animated host presents a kit and holds it up close when asked.' },
  },
  {
    src: '/site/zara-skinread.mp4', poster: '/site/zara-skinread.jpg', tag: 'prerec',
    he: { t: 'קוראת את העור', d: 'צופה שולחת תמונה, והמנחה מסמנת אזור T שמנוני ולחיים יבשות.' },
    en: { t: 'Reads your skin', d: 'A viewer sends a photo and the host points out an oily T-zone and dry cheeks.' },
  },
  {
    src: '/site/maya-gallery.mp4', poster: '/site/maya-gallery.jpg', tag: 'prerec',
    he: { t: 'סיור בגלריה', d: 'המנחה מציגה ציור ועונה לצופים שמברכים אותה.' },
    en: { t: 'Gallery tour', d: 'The host presents a painting and answers viewers who greet her.' },
  },
  {
    src: '/site/thai-host-live.mp4', poster: '/site/thai-host-live.jpg', tag: 'prerec',
    he: { t: 'לייב בתאית', d: 'מנחה תאית מציגה בדים במסך של אפליקציית לייב.' },
    en: { t: 'Thai live', d: 'A Thai host shows fabrics on a live-app screen.' },
  },
];
const TAG_LABEL: Record<Tag, { he: string; en: string }> = {
  real: { he: 'שידור חי אמיתי', en: 'Real live' },
  test: { he: 'לייב בדיקה', en: 'Live test' },
  prerec: { he: 'קליפ מוכן מראש', en: 'Pre-recorded clip' },
};

const GAME_CARDS = [
  { key: 'wheel', icon: Dices, he: { t: 'גלגל פרסים', d: 'הצופים מגיבים כדי להצטרף, היא מסובבת, הגלגל נעצר והיא קוראת בשם הזוכה.' }, en: { t: 'Prize wheel', d: 'Viewers comment to join, she spins, the wheel lands, she names the winner.' } },
  { key: 'ball', icon: CircleDot, he: { t: 'הגרלה בכדור זכוכית', d: 'השמות מהתגובות נופלים לכדור זכוכית, היא מושיטה יד ושולפת אחד.' }, en: { t: 'Glass ball draw', d: 'Names from the comments drop into a glass ball. She reaches in and pulls one.' } },
  { key: 'flash', icon: TagIcon, he: { t: 'מבצע בזק', d: '״30 תגובות והמחיר יורד.״ המחיר נשבר, ספירה לאחור, ״נשארו רק 10״, הקונים נקראים בשמם, ואזל המלאי.' }, en: { t: 'Flash deal', d: '"30 comments and the price drops." The price breaks, a countdown, "only 10 left", buyers called by name, SOLD OUT.' } },
  { key: 'giveaway', icon: Gift, he: { t: 'מתנה למי שנשאר', d: 'כותבים את המילה ונשארים עד הסוף. זוכה אחד, וכל משתתף הוא ליד.' }, en: { t: 'Giveaway', d: 'Comment the word and stay to the end. One winner, and every entrant is a lead.' } },
  { key: 'cohost', icon: Users, he: { t: 'לצידכם, או לבד', d: 'עובד עם מנחת ה-AI לבד, וגם כמנחה שותפה שעומדת לצידכם.' }, en: { t: 'Next to you, or alone', d: 'Works for the AI host alone and as co-host next to the owner.' } },
];
const HOW_STEPS = [
  { he: { t: 'אנחנו מקימים לכם את הלייב', d: 'הערוץ שלכם, המצלמה שלכם. אנחנו מחברים את מנחת ה-AI לפייסבוק, אינסטגרם, יוטיוב או טיקטוק.' }, en: { t: 'We set up your live', d: 'Your channel, your camera, your stream. We connect your AI host to Facebook, Instagram, YouTube or TikTok.' } },
  { he: { t: 'הנושא שלכם, השפה שלכם', d: 'בוחרים מוצר, נושא ושפה. היא לומדת את הקטלוג שלכם ומדברת בסגנון של המותג, בעברית או באנגלית.' }, en: { t: 'Your topic, your language', d: 'Pick the product, the topic and the language. She learns your catalog and talks like your brand, in Hebrew or English.' } },
  { he: { t: 'פיצ׳רים מותאמים, כתובים בקוד', d: 'גלגל פרסים, הגרלה מכדור זכוכית, הורדת מחיר בזמן אמת, הגרלות, ופיצ׳רים שאנחנו בונים במיוחד בשבילכם. בנויים כדי שיישארו לצפות וישתפו.' }, en: { t: 'Custom features, built in code', d: 'Prize wheel, glass ball draw, flash price drops, giveaways, and features we build just for you. Made to keep people watching and sharing.' } },
  { he: { t: 'צופים הופכים לקונים ולידים', d: 'היא קוראת לזוכים בשם, שמה את לינק הקנייה בצ׳אט, וכל זוכה משאיר שם וטלפון.' }, en: { t: 'Viewers turn into buyers and leads', d: 'She calls winners by name, drops the buy link in chat, and every winner leaves a name and phone.' } },
];
const GAME_POINTS = [
  { he: 'הגרלה הוגנת ומתועדת', hd: 'הזוכה נבחר במספר אקראי אמיתי, לפני האנימציה.', en: 'Fair draw, logged', ed: 'The winner is picked by a real random number before the animation.' },
  { he: 'כל זוכה הוא ליד', hd: 'שם וטלפון עוברים ישר לגיליון שלכם.', en: 'Every winner is a lead', ed: 'Name and phone go to your sheet.' },
  { he: 'המותג שלכם, הפרסים שלכם', hd: 'בעברית או באנגלית.', en: 'Your brand, your prizes', ed: 'English or Hebrew.' },
];

const Live = () => {
  const { isHebrew, pick } = useT();
  const L = isHebrew ? 'he' : 'en';
  useSeo({ path: '/live' });
  const cta = (source: string) => (
    <WaButton text={WA_TEXT[L]} label={pick('לייב פיילוט חינם', 'Free pilot live', 'Free pilot live')} source={source} />
  );
  const liveTest = pick('לייב בדיקה', 'Live test', 'Live test');
  const realLive = pick('שידור חי אמיתי', 'Real live', 'Real live');

  return (
    <SiteLayout sections={LIVE_SECTIONS} whatsappMessage={WA_TEXT[L]}>
      {/* hero */}
      <section className="mx-auto max-w-[1120px] px-5 pt-28 pb-14 md:pt-36">
        <div className="mx-auto max-w-[820px] text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ink/55">
            {pick('ללייב מכירות · מנחה AI', 'For live selling · AI host', 'For live selling · AI host')}
          </p>
          <h1 className="mt-4 text-[2.3rem] font-extrabold leading-[1.1] md:text-[3.4rem]">
            {pick(
              'מנחה AI שמוכרת בלייב, או עומדת לידכם כמנחה שותפה.',
              'An AI host that sells live, or stands next to you as your co-host.',
              'An AI host that sells live, or stands next to you as your co-host.'
            )}
          </h1>
          <div className="mt-8">{cta('live_hero')}</div>
        </div>
        <AdVideo
          src="/videos/live-cohost-moves.mp4"
          poster="/videos/live-cohost-moves.jpg"
          ratio="16/9"
          prio={3}
          tag={liveTest}
          label={pick('לייב בדיקה בבית קפה: המנחה השותפה נכנסת, מנופפת ועונה', 'Live test in a cafe: your AI co-host walks in, waves and answers', 'Live test in a cafe')}
          className="mx-auto mt-12 w-full max-w-[880px]"
        />
        <div className="mx-auto mt-12 max-w-[880px]">
          <ChannelLogos />
        </div>
      </section>

      {/* part 1: host alone */}
      <section id="host" className="mx-auto max-w-[1120px] px-5 py-16">
        <div className="grid items-center gap-12 md:grid-cols-[1fr_1fr]">
          <div>
            <p className="text-sm font-semibold text-ink/55">{pick('חלק 1', 'Part 1', 'Part 1')}</p>
            <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">
              {pick('מנחה AI לבד בלייב', 'The AI host, on her own', 'The AI host, on her own')}
            </h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-ink/75">
              {pick(
                'אתם לא צריכים להיות מול המצלמה. היא עולה לשידור ביוטיוב או בפייסבוק, מציגה את המוצר, קוראת את הצ׳אט ועונה.',
                'You do not need to be on camera. She goes live on YouTube or Facebook, presents the product, reads the chat and answers.',
                'You do not need to be on camera. She goes live on YouTube or Facebook, presents the product, reads the chat and answers.'
              )}
            </p>
            <ul className="mt-6 space-y-3">
              {HOST_POINTS.map(({ icon: Icon, ...p }) => (
                <li key={p.en} className="flex items-center gap-3 text-[1.05rem]">
                  <Icon className="h-5 w-5 shrink-0 text-ink/60" aria-hidden />
                  {p[L]}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-5">
            <AdVideo
              src={pick('/site/live-proof-he.mp4', '/site/live-proof-en.mp4', '/site/live-proof-th.mp4')}
              poster={pick('/site/live-proof-he.jpg', '/site/live-proof-en.jpg', '/site/live-proof-th.jpg')}
              tag={realLive}
              label={pick('יוטיוב ופייסבוק לייב, 30.10.2026: הצ׳אט בוחר את הסוף', 'YouTube and Facebook live, 30.10.2026: the chat picks the ending', 'YouTube and Facebook live')}
            />
            <AdVideo
              src="/site/prof-red-live.mp4"
              poster="/site/prof-red-live.jpg"
              tag={liveTest}
              label={pick('אדום ניצח, הוא מוזג, וכרטיס המוצר עולה עם המחיר', 'Red wins, he pours, and the product card comes up with the price', 'Red wins')}
            />
          </div>
        </div>
      </section>


      {/* restored: the AI host in Hebrew and English */}
      <section id="voices" className="mx-auto max-w-[1120px] scroll-mt-24 px-5 py-16">
        <Eyebrow>{pick('שמעו אותה', 'Hear her', 'Hear her')}</Eyebrow>
        <H2>{pick('אותה מנחה, בעברית ובאנגלית', 'The same host, in English and Hebrew')}</H2>
        <Lead>
          {pick(
            'מכירה בלייב עם קול טבעי ושפתיים מסונכרנות. לחצו על הרמקול כדי לשמוע.',
            'Live selling with a natural voice and lips in sync. Tap the speaker to hear her.'
          )}
        </Lead>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
          <figure>
            <AdVideo src="/maya/nova-he.mp4" poster="/maya/nova-he.jpg" tag={pick('קליפ מוכן מראש', 'Pre-recorded clip')} label="מנחה מונפשת מוכרת ערכת מדע, בעברית" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('מוצרי ילדים, בעברית', 'Kids products, in Hebrew')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/maya/nova-en.mp4" poster="/maya/nova-en.jpg" tag={pick('קליפ מוכן מראש', 'Pre-recorded clip')} label="An animated host sells a science kit, in English" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('מוצרי ילדים, באנגלית', 'Kids products, in English')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/agent/talk-he.mp4" poster="/agent/talk.jpg" ratio="4/5" label="המנחה מדברת בעברית" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('מנחה מציאותית, בעברית', 'Realistic host, in Hebrew')}</figcaption>
          </figure>
          <figure>
            <AdVideo src="/agent/talk-en.mp4" poster="/agent/talk.jpg" ratio="4/5" label="The host speaks English" />
            <figcaption className="mt-3 text-sm text-ink/60">{pick('מנחה מציאותית, באנגלית', 'Realistic host, in English')}</figcaption>
          </figure>
        </div>
      </section>

      {/* restored: more hosts, more products */}
      <section id="clips" className="mx-auto max-w-[1120px] scroll-mt-24 px-5 py-16">
        <Eyebrow>{pick('עוד קליפים', 'More clips', 'More clips')}</Eyebrow>
        <H2>{pick('עוד מנחים, עוד מוצרים', 'More hosts, more products')}</H2>
        <Lead>
          {pick(
            'כל קליפ מסומן: שידור חי אמיתי, לייב בדיקה או קליפ מוכן מראש. לחצו על הרמקול כדי לשמוע.',
            'Every clip is labeled: real live, live test or pre-recorded clip. Tap the speaker to hear it.'
          )}
        </Lead>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
          {GALLERY.map(c => (
            <figure key={c.src}>
              <AdVideo src={c.src} poster={c.poster} tag={TAG_LABEL[c.tag][L]} label={c[L].t} />
              <figcaption className="mt-3">
                <span className="block font-bold">{c[L].t}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink/60">{c[L].d}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* part 2: co-host */}
      <section id="cohost" className="mx-auto max-w-[1120px] px-5 py-16">
        <p className="text-sm font-semibold text-ink/55">{pick('חלק 2', 'Part 2', 'Part 2')}</p>
        <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">
          {pick('מנחה שותפה AI, לידכם', 'Your AI co-host, next to you', 'Your AI co-host, next to you')}
        </h2>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink/75">
          {pick(
            'אתם במצלמה. היא עומדת לידכם על המסך, עונה לצ׳אט, ונותנת לכם להתמקד במכירה.',
            'You are on camera. She stands next to you on screen, answers the chat, and lets you focus on selling.',
            'You are on camera. She stands next to you on screen, answers the chat, and lets you focus on selling.'
          )}
        </p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {COHOST_POINTS.map(({ icon: Icon, ...p }) => (
            <li key={p.en} className="inline-flex items-center gap-2 rounded-full border border-ink/12 px-4 py-2 text-[0.98rem]">
              <Icon className="h-4 w-4 text-ink/60" aria-hidden />
              {p[L]}
            </li>
          ))}
        </ul>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div>
            <AdVideo src="/videos/live-cohost-en.mp4" poster="/videos/live-cohost-en.jpg" ratio="16/9" tag={liveTest} label="Live test in English: your AI co-host answers next to the host" />
            <p className="mt-3 text-sm text-ink/55">{pick('באנגלית', 'In English', 'In English')}</p>
          </div>
          <div>
            <AdVideo src="/videos/live-cohost-he.mp4" poster="/videos/live-cohost-he.jpg" ratio="16/9" tag={liveTest} label="לייב בדיקה בעברית: המנחה השותפה עונה ליד המנחה" />
            <p className="mt-3 text-sm text-ink/55">{pick('בעברית', 'In Hebrew', 'In Hebrew')}</p>
          </div>
        </div>
        <div className="mt-10 grid items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
          <AdVideo src="/live/cohost-test.mp4" poster="/live/cohost-test.jpg" ratio="16/9" tag={liveTest} label={pick('מנחה אנושי ומנחה שותפה AI על אותו מסך: היא עונה על סרום ומציגה את המחיר', 'A human host and the AI co-host on one screen: she answers about a serum and shows the price')} />
          <p className="leading-relaxed text-ink/70">
            {pick(
              'ככה זה נראה כשאתם מדברים איתה כמו עם שותפה: צופה שואל על סרום ויטמין C, והיא עונה בשמו ומעלה כרטיס מוצר עם המחיר מהקטלוג.',
              'This is what it looks like when you talk to her like a partner: a viewer asks about a vitamin C serum, and she answers by name and brings up a product card with the price from your catalog.'
            )}
          </p>
        </div>
      </section>

      {/* live games: product feature of the AI host and co-host */}
      <section id="games" className="mx-auto max-w-[1120px] scroll-mt-24 px-5 py-16">
        <Eyebrow>{pick('Live Games · תוסף למנחה AI ולמנחה שותפה', 'Live Games · a feature of your AI host and co-host', 'Live Games · a feature of your AI host and co-host')}</Eyebrow>
        <H2>Live Games</H2>
        <Lead>
          {pick(
            'הופכים את הלייב לתוכנית. מנחת ה-AI שלכם מסובבת, מגרילה, מורידה את המחיר וקוראת לכל זוכה בשמו, עם פיצ׳רים שאנחנו כותבים בקוד למותג שלכם.',
            'Turn your live into a show. Your AI host spins, draws, drops the price and calls every winner by name, with features we code for your brand.'
          )}
        </Lead>

        <div className="mt-10">
          <h3 className="text-2xl font-extrabold md:text-3xl">{pick('אנחנו מריצים איתכם את השואו', 'We run the show with you')}</h3>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_STEPS.map((st, i) => (
              <li key={st.en.t} className="rounded-2xl border border-ink/12 p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold">{i + 1}</span>
                <span className="mt-3 block font-bold">{st[L].t}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink/65">{st[L].d}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 max-w-[70ch] text-[1.02rem] leading-relaxed text-ink/80">
            {pick(
              'נבנה על ידי מפתח AI שכותב דמויות חיות בקוד, לא תבנית מוכנה. צריכים משחק חדש ללייב? נבנה אותו.',
              'Built by an AI developer who codes live characters, not a template. If your live needs a new game, we build it.'
            )}
          </p>
        </div>

        <div className="mt-10 grid items-start gap-8 sm:grid-cols-2 sm:max-w-[760px]">
          <figure>
            <AdVideo
              src={pick('/live-games/reel_he.mp4', '/live-games/reel_en.mp4', '/live-games/reel_en.mp4')}
              poster={pick('/live-games/reel_he.jpg', '/live-games/reel_en.jpg', '/live-games/reel_en.jpg')}
              tag={pick('סרט קונספט', 'Concept film', 'Concept film')}
              label={pick('סרט קונספט: גלגל, כדור זכוכית ומבצע בזק עד שאזל המלאי', 'Concept film: wheel, glass ball and flash deal until sold out', 'Concept film')}
            />
            <figcaption className="mt-3 text-sm text-ink/60">
              {pick('סרט קונספט · המשחקים רצים בלייב כבר היום. הסצנות והשמות בסרט מדומיינים.', 'Concept film · the games run live today. Scenes and names in the film are made up.', 'Concept film · the games run live today.')}
            </figcaption>
          </figure>
          <figure>
            <AdVideo
              src="/live-games/real-test.mp4"
              poster="/live-games/real-test.jpg"
              tag={pick('לייב בדיקה פרטי', 'Private live test', 'Private live test')}
              label={pick('לייב בדיקה פרטי אמיתי: הקול והשפתיים שלה, והמשחקים רצים', 'A real private live test: her real voice and lips, the games running', 'Private live test')}
            />
            <figcaption className="mt-3 text-sm text-ink/60">
              {pick('הבדיקה האמיתית: לייב פרטי, הקול והשפתיים שלה. שמות הצופים הם שמות בדיקה.', 'The real test: a private live, her real voice and lips. Viewer names are test names.', 'The real test: a private live.')}
            </figcaption>
          </figure>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
          {GAME_CARDS.map(({ icon: Icon, key, ...c }) => (
            <article key={key} className="flex flex-col lg:col-span-2 [&:nth-child(n+4)]:lg:col-span-2">
              <AdVideo
                src={`/live-games/card-${key}-${L}.mp4`}
                poster={`/live-games/card-${key}-${L}.jpg`}
                label={c[L].t}
              />
              <Icon className="mt-5 h-5 w-5 text-ink/60" aria-hidden />
              <h3 className="mt-2 font-bold">{c[L].t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/65">{c[L].d}</p>
            </article>
          ))}
          <article className="flex flex-col rounded-2xl border border-dashed border-ink/20 p-5 lg:col-span-2">
            <Gavel className="h-5 w-5 text-ink/60" aria-hidden />
            <span className="mt-4 inline-flex w-fit rounded-md border border-ink/25 px-2 py-1 text-[0.72rem] font-bold leading-none text-ink/80">
              {pick('בקרוב', 'Coming soon', 'Coming soon')}
            </span>
            <h3 className="mt-3 font-bold">{pick('מכירה פומבית בלייב', 'Live auction', 'Live auction')}</h3>
          </article>
        </div>

        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {GAME_POINTS.map(p => (
            <li key={p.en} className="rounded-2xl border border-ink/12 p-5">
              <span className="block font-bold">{isHebrew ? p.he : p.en}</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink/65">{isHebrew ? p.hd : p.ed}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <p className="text-sm text-ink/70">
            {pick('מחיר: ', 'Price: ', 'Price: ')}
            <span className="font-semibold">{pick('דברו איתנו', 'Ask us', 'Ask us')}</span>
          </p>
          {cta('live_games')}
        </div>
      </section>

      {/* cta */}
      <section className="mx-auto max-w-[820px] px-5 pt-10 pb-24 text-center">
        <h2 className="text-3xl font-extrabold md:text-4xl">
          {pick('נסו לייב אחד איתה, בחינם.', 'Try one live with her, free.', 'Try one live with her, free.')}
        </h2>
        <p className="mt-3 text-lg text-ink/70">
          {pick('ספרו לנו מה אתם מוכרים. אנחנו מכינים את הלייב.', 'Tell us what you sell. We set up the live.', 'Tell us what you sell. We set up the live.')}
        </p>
        <div className="mt-8">{cta('live_bottom')}</div>
        <p className="mt-8 text-xs leading-relaxed text-ink/45">
          {pick(
            'המנחה היא בינה מלאכותית ואומרת זאת בלייב. כל קליפ מסומן: שידור חי אמיתי או לייב בדיקה.',
            'The host is artificial intelligence and says so on the live. Every clip is labeled: real live or live test.',
            'The host is artificial intelligence and says so on the live. Every clip is labeled: real live or live test.'
          )}
        </p>
      </section>
    </SiteLayout>
  );
};

export default Live;
