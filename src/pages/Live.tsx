import { Link2, MessageSquareText, Mic, UserPlus, Hand, Languages } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import WaButton from '@/components/site/WaButton';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';

/**
 * /live — AI live selling, merged from /live-selling and /maya.html (Dec 2026).
 * Part 1: the AI host runs the live alone (professor clips). Part 2: AI co-host next to you.
 * Offer: a free pilot live. Copy rules: no character names, say "live test" (not "viewers"),
 * no alerts by phone/WhatsApp, no result numbers.
 */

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
    <SiteLayout whatsappMessage={WA_TEXT[L]}>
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
