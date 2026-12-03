import { MessageSquareText, Mic, Link2, UserPlus, Dices, Languages } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import WaButton from '@/components/site/WaButton';
import ChannelLogos from '@/components/site/ChannelLogos';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';

/**
 * /live, v3 (3 Dec 2026). One product, two ways to use it.
 * Media rule (casting sheet release/site-redesign/casting-v3.jpg): only A-grade visuals.
 * 3 videos on the page: the Live Games reel (hero), the real YouTube live (host alone), the Kling co-host concept.
 * 8 stills: 4 game cards from the approved IG stills, 4 host portraits. No screen recordings, no badges on footage.
 * Every visual carries a small grey line saying what it is.
 */

const SECTIONS = [
  { href: '#ways', he: 'לבד או לידכם', en: 'Alone or with you', th: 'Alone or with you' },
  { href: '#games', he: 'משחקי לייב', en: 'Live Games', th: 'Live Games' },
  { href: '#hosts', he: 'בחרו מנחה', en: 'Pick your host', th: 'Pick your host' },
  { href: '#pilot', he: 'הפיילוט', en: 'The pilot', th: 'The pilot' },
];

const WA_TEXT = {
  he: 'היי רפאל, אני רוצה לייב פיילוט חינם עם מנחת AI. מה אני מוכר/ת: ',
  en: 'Hi Refael, I want a free pilot live with an AI host. What I sell: ',
};

type L2 = { he: string; en: string };

const FEATURES: { icon: typeof Mic; t: L2; d: L2 }[] = [
  { icon: MessageSquareText, t: { he: 'קוראת את הצ׳אט', en: 'Reads the chat' }, d: { he: 'כל תגובה, ברגע שהיא נכנסת.', en: 'Every comment, the moment it lands.' } },
  { icon: Mic, t: { he: 'עונה בשם, בקול', en: 'Answers by name, out loud' }, d: { he: '״דנה, יש את זה במידה שלך.״', en: '"Dana, it comes in your size."' } },
  { icon: Link2, t: { he: 'שמה את לינק הקנייה', en: 'Drops the buy link' }, d: { he: 'בצ׳אט, ברגע הנכון.', en: 'In the chat, at the right moment.' } },
  { icon: UserPlus, t: { he: 'שומרת כל ליד', en: 'Keeps every lead' }, d: { he: 'שם וטלפון, ישר לגיליון שלכם.', en: 'Name and phone, straight to your sheet.' } },
  { icon: Dices, t: { he: 'מריצה משחקי לייב', en: 'Runs Live Games' }, d: { he: 'גלגל, הגרלה, מבצע בזק, מתנה.', en: 'Wheel, draw, flash deal, giveaway.' } },
  { icon: Languages, t: { he: 'עברית ואנגלית', en: 'Hebrew and English' }, d: { he: 'עוברת שפה באמצע הלייב אם הצ׳אט עובר.', en: 'Switches mid-live if the chat does.' } },
];

const GAMES: { key: string; t: L2; d: L2 }[] = [
  { key: 'wheel', t: { he: 'גלגל פרסים', en: 'Prize wheel' }, d: { he: 'מגיבים כדי להשתתף. היא מסובבת ואומרת מי זכה.', en: 'People comment to join. She spins and names the winner.' } },
  { key: 'ball', t: { he: 'הגרלה מכדור זכוכית', en: 'Glass ball draw' }, d: { he: 'שמות מהצ׳אט נופלים לכדור. היא שולפת אחד.', en: 'Names from the chat drop into a glass ball. She pulls one.' } },
  { key: 'flash', t: { he: 'מבצע בזק', en: 'Flash deal' }, d: { he: 'שלושים תגובות והמחיר יורד. ספירה לאחור, ״נשארו 10״, נמכר הכל.', en: 'Thirty comments and the price drops. Countdown, "only 10 left", sold out.' } },
  { key: 'giveaway', t: { he: 'הגרלה', en: 'Giveaway' }, d: { he: 'מגיבים במילה, נשארים עד הסוף. זוכה אחד; כל משתתף הוא ליד.', en: 'Comment the word, stay to the end. One winner; every entry is a lead.' } },
];

const TRUST: L2[] = [
  { he: 'הגרלה הוגנת ומתועדת: מספר אקראי אמיתי, לפני האנימציה.', en: 'Fair draw, logged: a real random number, before the animation.' },
  { he: 'כל זוכה הוא ליד: שם וטלפון לגיליון שלכם.', en: 'Every winner is a lead: name and phone to your sheet.' },
  { he: 'המותג שלכם, הפרסים שלכם. עברית או אנגלית.', en: 'Your brand, your prizes. Hebrew or English.' },
];

const HOSTS: { src: string; name: string; d: L2 }[] = [
  { src: '/hosts/zara.jpg', name: 'Zara', d: { he: 'מציאותית. אופנה, יופי, בוטיקים.', en: 'Realistic. Fashion, beauty, boutiques.' } },
  { src: '/hosts/maya.jpg', name: 'Maya', d: { he: 'מציאותית. בית, תכשיטים, אולמות תצוגה.', en: 'Realistic. Home, jewellery, showrooms.' } },
  { src: '/hosts/nova.jpg', name: 'Nova', d: { he: 'מונפשת. ילדים, משחק, מותגים למשפחה.', en: 'Animated. Kids, play, family brands.' } },
  { src: '/hosts/smser.jpg', name: '', d: { he: 'מונפשת. צעירה, טכנולוגיה, שירות.', en: 'Animated. Young, tech, service.' } },
];

const STEPS: { t: L2; d: L2 }[] = [
  { t: { he: 'מספרים לנו מה אתם מוכרים', en: 'Tell us what you sell' }, d: { he: 'בוואטסאפ. שתי שורות מספיקות.', en: 'On WhatsApp. Two lines are enough.' } },
  { t: { he: 'אנחנו בונים אותה', en: 'We build her' }, d: { he: 'למוצרים שלכם, לערוץ שלכם, בשפה שלכם.', en: 'For your products, your channel, your language.' } },
  { t: { he: 'לייב אחד ביחד, חינם', en: 'One live together, free' }, d: { he: 'אחר כך מדברים על מחיר.', en: 'Then we talk about price.' } },
];

const h2 = 'text-[1.9rem] leading-[1.15] md:text-[2.5rem]';

const Live = () => {
  const { isHebrew, pick } = useT();
  const L: 'he' | 'en' = isHebrew ? 'he' : 'en';
  useSeo({ path: '/live' });
  const cta = (source: string) => (
    <WaButton text={WA_TEXT[L]} label={pick('קבעו לייב פיילוט חינם', 'Book a free pilot live', 'Book a free pilot live')} source={source} />
  );

  return (
    <SiteLayout sections={SECTIONS} whatsappMessage={WA_TEXT[L]}>
      {/* 1. Hero: the product in one film */}
      <section className="mx-auto max-w-[1120px] px-5 pt-16 pb-12 md:pt-28 md:pb-24">
        <div className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div>
            <h1 className="text-[2.3rem] leading-[1.06] md:text-[3.6rem]">
              {pick('מנחת AI שמריצה את הלייב שלכם. או עומדת לידכם.', 'An AI host who runs your live. Or stands next to you.')}
            </h1>
            <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-ink/75 md:text-xl">
              {pick(
                'היא מציגה, קוראת את הצ׳אט ועונה לאנשים בשמם, בקול. שמה את לינק הקנייה. שומרת כל ליד. הלייב הראשון עלינו.',
                'She presents, reads the chat and answers people by name, out loud. Drops the buy link. Keeps every lead. Your first live is on us.'
              )}
            </p>
            <div className="mt-8">{cta('live_hero')}</div>
            <p className="mt-3 text-sm text-ink/55">{pick('בוואטסאפ, בלי טפסים.', 'On WhatsApp, no forms.')}</p>
          </div>
          <AdVideo
            src={pick('/live/reel_he.mp4', '/live/reel_en.mp4')}
            poster={pick('/live/reel_he.jpg', '/live/reel_en.jpg')}
            ratio="9/16"
            prio={3}
            tag={pick('סרט קונספט. המשחקים רצים בלייב היום.', 'Concept film. The games run live today.')}
            label={pick('סרט קונספט של מנחת ה-AI ומשחקי הלייב', 'Concept film of the AI host and Live Games')}
            className="mx-auto w-full max-w-[280px] md:max-w-[340px]"
          />
        </div>
      </section>

      {/* 2. What she does */}
      <section id="what" className="scroll-mt-20 bg-mist">
        <div className="mx-auto max-w-[1120px] px-5 py-12 md:py-20">
          <h2 className={h2}>{pick('מה היא עושה בלייב שלכם', 'What she does on your live')}</h2>
          <p className="mt-3 max-w-[56ch] text-lg text-ink/70">
            {pick('אותה מנחה, אותן יכולות, בין אם היא לבד או לידכם.', 'The same host, the same skills, whether she is alone or next to you.')}
          </p>
          <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, t, d }) => (
              <li key={t.en} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-[1.08rem] leading-snug">{t[L]}</h3>
                  <p className="mt-1 text-[0.98rem] leading-relaxed text-ink/65">{d[L]}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Two ways to use her */}
      <section id="ways" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-12 md:py-24">
        <h2 className={h2}>{pick('שתי דרכים להשתמש בה', 'Two ways to use her')}</h2>
        <div className="mt-10 grid gap-14 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
          <article>
            <h3 className="text-2xl">{pick('מנחת AI לבד', 'AI host on her own')}</h3>
            <p className="mt-2 max-w-[40ch] text-[1.02rem] leading-relaxed text-ink/70">
              {pick(
                'אתם לא מול המצלמה. המנחה עולה לשידור, מציג, קורא את הצ׳אט ועונה. הלייב כולו עליו.',
                'You stay off camera. The host goes live, presents, reads the chat and answers. The whole live is theirs.'
              )}
            </p>
            <AdVideo
              src="/live/host-alone.mp4"
              poster="/live/host-alone.jpg"
              ratio="9/16"
              tag={pick('לייב אמיתי ביוטיוב, אוקטובר 2026. התגובה היחידה הייתה שלנו.', 'Real live on YouTube, Oct 2026. The one comment was ours.')}
              label={pick('מנחה AI מריץ לייב אמיתי ביוטיוב לבד', 'An AI host running a real YouTube live on his own')}
              className="mx-auto mt-7 w-full max-w-[240px] md:ms-0 md:max-w-[280px]"
              silent
            />
          </article>
          <article>
            <h3 className="text-2xl">{pick('מנחה שותפה, לידכם', 'Co-host, next to you')}</h3>
            <p className="mt-2 max-w-[44ch] text-[1.02rem] leading-relaxed text-ink/70">
              {pick(
                'אתם מול המצלמה. היא עומדת לידכם על המסך, לוקחת את הצ׳אט ונותנת לכם למכור.',
                'You are on camera. She stands next to you on screen, takes the chat and lets you sell.'
              )}
            </p>
            <AdVideo
              src="/live/cohost-concept.mp4"
              poster="/live/cohost-concept.jpg"
              ratio="16/9"
              tag={pick('סרט קונספט: בעל חנות והמנחה שלו. בלייב שלכם, אתם במקומו.', 'Concept film: a shop owner and his AI co-host. On your live, that is you.')}
              label={pick('סרט קונספט: בעל חנות ומנחת AI זה לצד זו', 'Concept film: a shop owner and an AI co-host side by side')}
              className="mx-auto mt-7 w-full md:ms-0 md:max-w-[600px]"
              silent
            />
          </article>
        </div>
      </section>

      {/* 4. Live Games */}
      <section id="games" className="scroll-mt-20 bg-mist">
        <div className="mx-auto max-w-[1120px] px-5 py-12 md:py-24">
          <div className="md:flex md:items-end md:justify-between md:gap-16">
            <div>
              <h2 className={h2}>{pick('משחקי לייב', 'Live Games')}</h2>
              <p className="mt-3 max-w-[44ch] text-lg leading-relaxed text-ink/70">
                {pick(
                  'הופכים את הלייב לתוכנית. היא מסובבת, מגרילה, מורידה מחיר וקוראת לכל זוכה בשם.',
                  'Turn your live into a show. She spins, draws, drops the price and calls every winner by name.'
                )}
              </p>
            </div>
            <ul className="mt-6 max-w-[40ch] space-y-1.5 text-[0.95rem] leading-relaxed text-ink/65 md:mt-0">
              {TRUST.map(t => <li key={t.en}>{t[L]}</li>)}
            </ul>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {GAMES.map(g => (
              <figure key={g.key}>
                <img src={`/live/game-${g.key}.jpg`} alt="" loading="lazy" width={800} height={1000} className="aspect-[4/5] w-full rounded-xl object-cover" />
                <figcaption className="mt-3">
                  <span className="block font-medium leading-snug">{g.t[L]}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink/65">{g.d[L]}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-6 text-[13px] text-ink/55">
            {pick('הסטילס מהסרט. מכירה פומבית בלייב: בקרוב.', 'Stills from the concept film. Live auction: coming soon.')}
          </p>
        </div>
      </section>

      {/* 5. Pick your host */}
      <section id="hosts" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-12 md:py-24">
        <h2 className={h2}>{pick('בחרו מנחה', 'Pick your host')}</h2>
        <p className="mt-3 max-w-[52ch] text-lg text-ink/70">
          {pick('ארבעה פרצופים, מנחה אחת. אותו צ׳אט, אותם משחקים, אותם לידים.', 'Four faces, one host. Same chat, same games, same leads.')}
        </p>
        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
          {HOSTS.map(h => (
            <li key={h.src}>
              <img src={h.src} alt={h.name || pick('מנחה מונפשת', 'Animated host')} loading="lazy" width={640} height={640} className="aspect-square w-full rounded-2xl object-cover" />
              {h.name && <span className="mt-3 block font-medium">{h.name}</span>}
              <span className={`block text-sm leading-relaxed text-ink/65 ${h.name ? 'mt-0.5' : 'mt-3'}`}>{h.d[L]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-ink/55">{pick('רוצים דמות משלכם? בונים גם את זה.', 'Want a character of your own? We build that too.')}</p>
      </section>

      {/* 6. Channels */}
      <section className="bg-mist">
        <div className="mx-auto max-w-[1120px] px-5 py-10 md:py-16">
          <ChannelLogos />
        </div>
      </section>

      {/* 7. The pilot */}
      <section id="pilot" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-12 md:py-24">
        <h2 className={h2}>{pick('איך עובד הפיילוט', 'How the pilot works')}</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t.en} className="flex gap-4 md:block">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-[0.95rem] font-medium text-primary-foreground">{i + 1}</span>
              <div className="md:mt-4">
                <h3 className="text-xl leading-snug">{s.t[L]}</h3>
                <p className="mt-1 text-[0.98rem] leading-relaxed text-ink/65">{s.d[L]}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 8. Final CTA */}
      <section className="mx-auto max-w-[760px] px-5 pb-20 pt-0 text-center md:pt-8">
        <h2 className={h2}>{pick('הלייב הראשון שלכם איתה חינם.', 'Your first live with her is free.')}</h2>
        <p className="mx-auto mt-3 max-w-[40ch] text-lg text-ink/70">
          {pick('ספרו לנו מה אתם מוכרים. השאר עלינו.', 'Tell us what you sell. The rest is on us.')}
        </p>
        <div className="mt-8">{cta('live_bottom')}</div>
        <p className="mx-auto mt-10 max-w-[64ch] text-xs leading-relaxed text-ink/45">
          {pick(
            'היא AI ואומרת את זה בשידור. כל קליפ בעמוד אומר מה הוא: לייב אמיתי או סרט קונספט.',
            'She is AI and says so on air. Every clip on this page says what it is: a real live or a concept film.'
          )}
        </p>
      </section>
    </SiteLayout>
  );
};

export default Live;
