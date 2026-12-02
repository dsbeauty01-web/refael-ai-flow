import { Link } from 'react-router-dom';
import SiteLayout from '@/components/site/SiteLayout';
import WaButton from '@/components/site/WaButton';
import { Eyebrow, Disclosure } from '@/components/site/kit';
import { useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';
import { BUSINESS } from '@/config/avatars';

/** /about — the founder. Short and human. No invented credentials, clients or numbers. */

const WA_TEXT = {
  he: 'היי רפאל, קראתי עליך באתר. ',
  en: 'Hi Refael, I read about you on the site. ',
};

const About = () => {
  const { isHebrew, pick } = useT();
  const L = isHebrew ? 'he' : 'en';
  useSeo({ path: '/about' });
  const p = 'mt-5 text-[1.1rem] leading-[1.8] text-ink/80';

  return (
    <SiteLayout whatsappMessage={WA_TEXT[L]}>
      <section className="mx-auto max-w-[760px] px-5 pt-28 pb-24 md:pt-36">
        <Eyebrow>{pick('אודות', 'About', 'About')}</Eyebrow>
        <h1 className="mt-4 text-[2.4rem] font-extrabold leading-[1.1] md:text-[3.2rem]">
          {pick('היי, אני רפאל.', 'Hi, I’m Refael.')}
        </h1>
        <p className={p}>
          {pick(
            'אני מפתח AI עצמאי, ובניתי את Refael.ai לבד. אני עובד מישראל ומתאילנד.',
            'I’m a solo AI developer, and I built Refael.ai on my own. I work from Israel and Thailand.'
          )}
        </p>
        <p className={p}>
          {pick(
            'אני בונה אווטארים חיים שמדברים, מנחות AI ללייב ולאתר, ואפליקציות AI אינטראקטיביות. כל דמות מדברת בקול, עונה מתוך המידע של העסק, ואומרת בגלוי שהיא AI.',
            'I build live talking avatars, AI hosts for live streams and websites, and interactive AI apps. Every character speaks out loud, answers from the business’s own info, and says openly that it is AI.'
          )}
        </p>
        <p className={p}>
          {pick(
            'אני עובד בעברית ובאנגלית. אם יש לכם עסק, מוצר או רעיון, כתבו לי בוואטסאפ. אני עונה בעצמי.',
            'I work in Hebrew and English. If you have a business, a product or an idea, message me on WhatsApp. I answer myself.'
          )}
        </p>
        <p className="mt-8 text-ink/65">
          {pick('רוצים לראות מה אני בונה? ', 'Want to see what I build? ')}
          <Link to="/lab" className="font-semibold text-live-a hover:underline">{pick('למעבדה', 'Visit the lab')}</Link>
        </p>
        <div className="mt-10">
          <WaButton text={WA_TEXT[L]} label={pick('כתבו לי בוואטסאפ', 'Message me on WhatsApp', 'Message me on WhatsApp')} source="about" />
        </div>
        <p className="mt-8 text-sm text-ink/55">
          {pick(`${BUSINESS.nameHe}, ${BUSINESS.entityHe}`, `${BUSINESS.name}, ${BUSINESS.entityEn}`)} · {BUSINESS.email}
        </p>
        <Disclosure>
          {pick(
            'הדמויות והמנחות באתר הזה הן בינה מלאכותית. רפאל הוא אדם אמיתי.',
            'The characters and hosts on this site are artificial intelligence. Refael is a real person.'
          )}
        </Disclosure>
      </section>
    </SiteLayout>
  );
};

export default About;
