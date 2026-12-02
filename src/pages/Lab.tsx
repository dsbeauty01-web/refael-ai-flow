import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Languages, Gamepad2, Building2, School, Smartphone, Mic } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import WaButton from '@/components/site/WaButton';
import { Eyebrow, H2, Lead, Section, Disclosure } from '@/components/site/kit';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';

/**
 * /lab — R&D and custom builds (Dec 2026): Nova (live, camera-based kids dance teacher)
 * and "Stories that listen" (interactive kids stories). Framed as custom development.
 * Honest labels: Nova clip is a live test; the stories clip is a concept video.
 */

const WA_TEXT = {
  he: 'היי רפאל, ראיתי את המעבדה. אני רוצה לבנות משהו דומה למוצר שלי: ',
  en: 'Hi Refael, I saw the lab. I want to build something like this for my product: ',
};

const NOVA_POINTS = [
  { icon: Camera, he: 'רואה את הילד דרך המצלמה, בדפדפן', en: 'Sees the child through the camera, in the browser' },
  { icon: Gamepad2, he: 'משחקי תנועה: לרקוד, לקפוא, לחקות', en: 'Movement games: dance, freeze, copy me' },
  { icon: Languages, he: 'מדברת עברית ואנגלית, בקול', en: 'Talks out loud, in Hebrew and English' },
];


const FOR = [
  { icon: Building2, he: { t: 'עסקים', d: 'דמות חיה שמדברת עם הלקוחות שלכם, במראה ובקול של המותג.' }, en: { t: 'Businesses', d: 'A live character that talks to your customers, with your brand’s look and voice.' } },
  { icon: School, he: { t: 'בתי ספר', d: 'מורה AI שמדבר עם תלמידים, שואל ומגיב.' }, en: { t: 'Schools', d: 'An AI teacher that talks with students, asks and responds.' } },
  { icon: Smartphone, he: { t: 'מפתחי אפליקציות', d: 'אווטאר מדבר או דמות AI בתוך האפליקציה שלכם.' }, en: { t: 'App makers', d: 'A talking avatar or AI character inside your app.' } },
];

const Lab = () => {
  const { isHebrew, pick } = useT();
  const L = isHebrew ? 'he' : 'en';
  useSeo({ path: '/lab' });
  const Arrow = () => <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />;
  const points = (list: typeof NOVA_POINTS) => (
    <ul className="mt-6 space-y-3">
      {list.map(({ icon: Icon, ...p }) => (
        <li key={p.en} className="flex items-center gap-3 text-[1.05rem]">
          <Icon className="h-5 w-5 shrink-0 text-live-a" aria-hidden />
          {p[L]}
        </li>
      ))}
    </ul>
  );

  return (
    <SiteLayout whatsappMessage={WA_TEXT[L]}>
      {/* hero */}
      <section className="mx-auto max-w-[900px] px-5 pt-28 pb-10 text-center md:pt-36">
        <Eyebrow>{pick('המעבדה · מחקר ופיתוח', 'The lab · R&D', 'The lab · R&D')}</Eyebrow>
        <h1 className="mt-4 text-[2.3rem] font-extrabold leading-[1.1] md:text-[3.3rem]">
          {pick('אנחנו בונים אווטארים חיים שמדברים, ', 'We build live talking avatars ')}
          <span className="text-live-gradient">{pick('ואפליקציות AI שמגיבות.', 'and interactive AI apps.')}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[56ch] text-lg leading-relaxed text-ink/75">
          {pick(
            'אלה פרויקטים שאנחנו מפתחים כאן, ואותה טכנולוגיה זמינה לפיתוח בהתאמה לעסקים, לבתי ספר ולמפתחי אפליקציות. רוצים אחד כזה למוצר שלכם? דברו איתנו.',
            'These are projects we develop in-house, and the same tech is available as custom development for businesses, schools and app makers. Want one for your product? Talk to us.'
          )}
        </p>
        <div className="mt-8">
          <WaButton text={WA_TEXT[L]} label={pick('דברו איתנו על פיתוח', 'Talk to us about a build', 'Talk to us about a build')} source="lab_hero" />
        </div>
      </section>

      {/* Nova */}
      <Section id="nova">
        <div className="grid items-center gap-10 md:grid-cols-[1.25fr_0.75fr]">
          <AdVideo
            src="/videos/lab-nova-camera.mp4"
            poster="/videos/lab-nova-camera.jpg"
            ratio="16/9"
            tag={pick('לייב בדיקה', 'Live test')}
            label={pick('נובה, מורת ריקוד AI, רואה את הרקדן דרך המצלמה ומגיבה בזמן אמת', 'Nova, an AI dance teacher, sees the dancer through the camera and reacts live')}
          />
          <div>
            <Eyebrow>Nova</Eyebrow>
            <H2>{pick('מורת ריקוד AI לילדים, בלייב', 'A live AI dance teacher for kids')}</H2>
            <Lead>
              {pick(
                'נובה רואה את הילד דרך המצלמה, מדגימה תנועה, ומגיבה למה שהוא עושה. בקליפ: לייב בדיקה עם מבוגר, בעברית.',
                'Nova sees the child through the camera, shows a move and reacts to what the child does. In the clip: a live test with an adult, in Hebrew.'
              )}
            </Lead>
            {points(NOVA_POINTS)}
          </div>
        </div>
      </Section>

      {/* Stories that listen (concept video, not a working app) */}
      <Section id="stories">
        <div className="grid items-start gap-10 md:grid-cols-[1fr_0.6fr]">
          <div>
            <Eyebrow>{pick('סיפורים שמקשיבים', 'Stories that listen', 'Stories that listen')}</Eyebrow>
            <H2>{pick('סיפור שמשתנה לפי מה שהילד אומר', 'A story that changes with what the child says')}</H2>
            <Lead>
              {pick(
                'הילד אומר מה יקרה עכשיו, והסיפור משתנה בזמן אמת. גם כשהתשובה לא הייתה ברשימה: הינשוף שואל ״אדום או כחול?״, הילדה עונה ״סגול!״, והיער נצבע בסגול. בסוף, ההורה מקבל כרטיס קצר עם מה שהילד עשה בסיפור.',
                'The child says what happens next, and the story changes live. Even when the answer was not on the list: the owl offers red or blue, she says "Purple!", and the forest turns purple. At the end, the parent gets a short card of what the child did.'
              )}
            </Lead>
            <p className="mt-5 max-w-[60ch] leading-relaxed text-ink/70">
              {pick(
                'יש סרטונים אינטראקטיביים שבהם לוחצים על א׳ או ב׳. כאן הסיפור מקשיב לקול של הילד, ויכול להגיד כן גם לתשובה שאף אחד לא תכנן.',
                'Click A-or-B interactive videos already exist. This one listens to the child’s voice, and can say yes to an answer nobody planned.'
              )}
            </p>
            <p className="mt-5 max-w-[60ch] leading-relaxed text-ink/70">
              {pick(
                'להורים, למורים, לסופרי ילדים ולהוצאות לאור, ולמותגי חינוך וצעצועים. אנחנו בונים לכם סיפור בהתאמה אישית, עם הדמות שלכם והשיעור שלכם: ספירה, צבעים, מילים באנגלית או סיפור לפני השינה.',
                'For parents, teachers, kids’ authors and publishers, and education and toy brands. We build a custom story for you, with your own character and your own lesson: counting, colours, English words or bedtime.'
              )}
            </p>
            <div className="mt-7">
              <WaButton
                text={pick('היי רפאל, אני רוצה סיפור שמקשיב. בשביל: ', 'Hi Refael, I want a story that listens. It is for: ')}
                label={pick('רוצים סיפור כזה לילדים, לכיתה או למותג? דברו איתנו', 'Want a story like this for your kids, class or brand? Talk to us')}
                source="lab_stories"
              />
            </div>
          </div>
          <AdVideo
            src="/videos/lab-stories.mp4"
            poster="/videos/lab-stories.jpg"
            tag={pick('סרטון קונספט', 'Concept video')}
            label={pick('סיפורים שמקשיבים: ילדה מדברת עם שועל וינשוף בסיפור', 'Stories that listen: a girl talks with a fox and an owl in the story')}
            className="mx-auto w-full max-w-[300px]"
          />
        </div>
      </Section>

      {/* talk to the AI now */}
      <Section>
        <Link to="/voices" className="group flex flex-col items-start gap-4 rounded-[28px] border border-live-a/30 bg-gradient-to-br from-live-a/[0.08] to-transparent p-8 transition hover:border-live-a/60 md:flex-row md:items-center md:justify-between md:p-10">
          <div className="flex items-start gap-4">
            <Mic className="mt-1 h-8 w-8 shrink-0 text-live-a" aria-hidden />
            <div>
              <h2 className="text-2xl font-extrabold md:text-3xl">{pick('דברו עם ה־AI עכשיו', 'Talk to the AI now', 'Talk to the AI now')}</h2>
              <p className="mt-2 leading-relaxed text-ink/70">
                {pick('מספר סיפורים, פקידת קבלה ומנחי שידור. לחצו ודברו איתם בקול, מהדפדפן.', 'A storyteller, a receptionist and live hosts. Click and talk to them out loud, from your browser.')}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 font-bold text-live-a">{pick('לסוכני הקול', 'Open the voice agents', 'Open the voice agents')} <Arrow /></span>
        </Link>
      </Section>

      {/* for whom */}
      <Section>
        <H2 center>{pick('אנחנו בונים את זה גם בשבילכם', 'We build this for you too')}</H2>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {FOR.map(({ icon: Icon, ...f }) => (
            <li key={f.en.t} className="rounded-3xl border border-ink/10 bg-white/[0.03] p-7">
              <Icon className="h-7 w-7 text-live-a" aria-hidden />
              <h3 className="mt-3 text-xl font-bold">{f[L].t}</h3>
              <p className="mt-2 leading-relaxed text-ink/70">{f[L].d}</p>
            </li>
          ))}
        </ul>
      </Section>

      <section className="mx-auto max-w-[820px] px-5 pt-6 pb-24 text-center">
        <h2 className="text-3xl font-extrabold md:text-4xl">{pick('יש לכם רעיון? בואו נבנה אותו.', 'Have an idea? Let’s build it.')}</h2>
        <p className="mt-3 text-lg text-ink/70">{pick('ספרו לנו מה המוצר ומי המשתמשים.', 'Tell us what the product is and who uses it.')}</p>
        <div className="mt-8">
          <WaButton text={WA_TEXT[L]} label={pick('דברו איתנו על פיתוח', 'Talk to us about a build', 'Talk to us about a build')} source="lab_bottom" />
        </div>
        <Disclosure>
          {pick(
            'הדמויות בעמוד הזה הן בינה מלאכותית. קליפ הריקוד הוא לייב בדיקה, וקליפ הסיפור הוא סרטון קונספט שנוצר ב־AI.',
            'The characters on this page are artificial intelligence. The dance clip is a live test, and the story clip is a concept video made with AI.'
          )}
        </Disclosure>
      </section>
    </SiteLayout>
  );
};

export default Lab;
