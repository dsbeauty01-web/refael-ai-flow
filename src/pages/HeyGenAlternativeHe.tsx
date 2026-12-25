import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calculator, Captions, FileCheck2, Languages, UserCheck } from 'lucide-react';
import SiteLayout from '@/components/site/SiteLayout';
import AdVideo from '@/components/site/AdVideo';
import WaButton from '@/components/site/WaButton';
import { Disclosure, H2, Lead, Section } from '@/components/site/kit';
import { faqLd, useSeo } from '@/components/site/Seo';
import { useT } from '@/components/refael/i18n';

const PATH = '/heygen-alternative-he';
const SEO_TITLE = 'חלופה ל HeyGen בעברית, סרטוני אווטאר מוכנים בלי קרדיטים, Refael.ai';
const SEO_DESCRIPTION = 'לא קשורים ל HeyGen. נתקעתם בקרדיטים או בעברית רובוטית, שלחו טקסט וקבלו סרטון אווטאר מוכן, אותה דמות קבועה. דוגמה חינם.';

const CHECKS = [
  {
    icon: Calculator,
    title: 'עלות לדקת וידאו מוכן',
    body: 'בדקו כמה דקות מוכנות לפרסום אתם באמת מקבלים מהחבילה, כולל תיקונים ורינדורים חוזרים. קרדיטים עלולים להיגמר לפני שהתוצאה מוכנה.',
  },
  {
    icon: Languages,
    title: 'עברית עם שמות ומספרים',
    body: 'הקלידו את שם העסק, שם פרטי, מספר ותאריך. האם ההגייה נשמעת טבעית והמילים נאמרות נכון?',
  },
  {
    icon: UserCheck,
    title: 'אותה דמות בכל סרטון',
    body: 'צרו כמה סרטונים רצופים ובדקו שהפנים, הסגנון והתנועות נשארים עקביים מסרטון לסרטון.',
  },
];

const COMPARISON_ROWS = [
  {
    label: 'מי עושה את העבודה',
    diy: 'אתם כותבים, בוחרים דמות, מפיקים ובודקים.',
    ours: 'אנחנו מלטשים, מפיקים ובודקים.',
  },
  {
    label: 'עברית',
    diy: 'תלויה בדמות, בקול ובהגדרות. חשוב לבדוק שמות ומספרים.',
    ours: 'בודקים את הטקסט וההיגוי בעברית לפני מסירה.',
  },
  {
    label: 'קרדיטים',
    diy: 'ההפקה מנוהלת לפי הקרדיטים והתנאים של החבילה.',
    ours: 'אין צורך לנהל קרדיטים או להפעיל מערכת הפקה.',
  },
  {
    label: 'דמות קבועה',
    diy: 'תלויה בבחירת הדמות ובהגדרות של כל הפקה.',
    ours: 'שומרים על אותה דמות שנבחרה לאורך הסדרה.',
  },
  {
    label: 'התוצאה',
    diy: 'קובץ שאתם מפיקים, מייצאים ובודקים.',
    ours: 'סרטון מוכן לפרסום, עם כתוביות אם סוכם.',
  },
];

const FAQS = [
  {
    q: 'האם אתם קשורים ל HeyGen?',
    a: 'לא. Refael.ai הוא שירות עצמאי, ואין קשר, שיוך או אישור מטעם HeyGen.',
  },
  {
    q: 'למה העברית יוצאת ג׳יבריש או רובוטית?',
    a: 'לפעמים הקול לא מותאם לעברית, או שהטקסט כולל שמות, מספרים וראשי תיבות שהמערכת קוראת אחרת. בדיקה קצרה עם הטקסט שלכם מגלה את זה לפני הפקה מלאה.',
  },
  {
    q: 'איך בודקים עלות לדקת וידאו מוכן?',
    a: 'מחלקים את עלות החבילה במספר הדקות הסופיות שאפשר לפרסם, ולא במספר הקרדיטים. מחשבים גם רינדורים ותיקונים שנדרשו כדי להגיע לתוצאה.',
  },
  {
    q: 'אפשר להתחיל בקטן?',
    a: 'כן. שלחו טקסט קצר וקבלו דוגמה חינם. כך אפשר לבדוק את העברית, הדמות והתוצאה לפני שממשיכים.',
  },
  {
    q: 'כמה זה עולה?',
    a: '180 ₪ לשעת תוכן מוגמר בעברית. קודם דוגמה חינם מהטקסט שלכם, בלי התחייבות.',
  },
];

export default function HeyGenAlternativeHe() {
  const { language, setLanguage } = useT();

  useEffect(() => {
    if (language !== 'he') setLanguage('he');
  }, [language, setLanguage]);

  useSeo({
    path: PATH,
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    jsonLd: [faqLd(FAQS)],
  });

  return (
    <SiteLayout whatsappMessage="AVATAR HEYGEN" className="font-hebrew">
      <div lang="he" dir="rtl">
        <section className="mx-auto grid max-w-[1120px] items-center gap-10 px-5 pb-14 pt-24 md:grid-cols-[1.1fr_0.75fr] md:gap-14 md:pb-20 md:pt-32">
          <div className="text-center md:text-start">
            <p className="text-sm font-semibold text-muted-foreground">סרטוני אווטאר מוכנים בעברית</p>
            <h1 className="mt-4 text-[2.3rem] leading-[1.12] md:text-[3.35rem]">
              חלופה ל HeyGen בעברית, בלי להתעסק בקרדיטים.
            </h1>
            <p className="mx-auto mt-6 max-w-[58ch] text-lg leading-relaxed text-muted-foreground md:mx-0">
              לא קשורים ל-HeyGen. אם אתם כבר עושים סרטוני אווטאר ונתקעים בקרדיטים, בעברית רובוטית או בדמות שמשתנה, יש דרך אחרת. שולחים טקסט, מקבלים סרטון מוכן.
            </p>
            <p className="mx-auto mt-4 max-w-[58ch] leading-relaxed text-muted-foreground md:mx-0">
              שפטו בעצמכם את הדוגמה החינמית מהטקסט שלכם. השירות מתאים במיוחד לתוכן מדובר בעברית בכמויות, לשיעורי קורס ולסדרות שבועיות, עם סרטונים מוכנים עבורכם.
            </p>
            <div className="mt-8">
              <p className="mb-4 text-lg font-semibold">180 ₪ לשעת תוכן מוגמר בעברית</p>
              <WaButton text="AVATAR HEYGEN" label="דוגמה חינם בוואטסאפ" source="heygen_alternative_he_hero" />
              <p className="mt-3 text-sm text-muted-foreground">שלחו AVATAR HEYGEN</p>
            </div>
          </div>
          <AdVideo
            src="/agent/talk-he.mp4"
            poster="/agent/talk.jpg"
            ratio="4/5"
            prio={3}
            label="מגישת AI מדברת בעברית בסרטון דוגמה"
            tag="המגישה בסרטון היא AI. סרטון דוגמה בעברית."
            className="mx-auto w-full max-w-[360px]"
          />
        </section>

        <Section id="checks">
          <div className="mx-auto max-w-[760px] text-center">
            <H2>לפני שמחליפים כלי, בדקו 3 דברים</H2>
            <Lead center>אל תסתפקו בתצוגה הראשונה. בדקו את שלושת הדברים האלה על הטקסט שלכם.</Lead>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {CHECKS.map(({ icon: Icon, title, body }, index) => (
              <article key={title} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center justify-between gap-4">
                  <Icon className="h-6 w-6 text-primary" aria-hidden />
                  <span className="text-sm font-semibold text-muted-foreground">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-xl">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section id="comparison">
          <div className="mx-auto max-w-[780px] text-center">
            <H2>עשה זאת בעצמך מול Refael.ai</H2>
            <Lead center>HeyGen הוא כלי שאתם מפעילים. Refael.ai הוא שירות שמכין עבורכם את הסרטון.</Lead>
          </div>

          <div className="mt-10 hidden grid-cols-[0.75fr_1fr_1fr] gap-5 px-5 text-sm font-semibold text-muted-foreground md:grid">
            <span>מה בודקים</span>
            <span>HeyGen, עשה זאת בעצמך</span>
            <span>Refael.ai, שירות מלא</span>
          </div>
          <div className="mt-3 space-y-4">
            {COMPARISON_ROWS.map(row => (
              <article key={row.label} className="grid gap-4 rounded-2xl border border-border bg-card p-5 md:grid-cols-[0.75fr_1fr_1fr] md:items-start md:gap-5">
                <h3 className="text-lg">{row.label}</h3>
                <div>
                  <p className="mb-1 text-sm font-semibold text-muted-foreground md:hidden">HeyGen, עשה זאת בעצמך</p>
                  <p className="leading-relaxed text-muted-foreground">{row.diy}</p>
                </div>
                <div className="rounded-xl bg-secondary p-4 md:-m-1">
                  <p className="mb-1 text-sm font-semibold text-primary md:hidden">Refael.ai, שירות מלא</p>
                  <p className="leading-relaxed">{row.ours}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-5 text-center text-[13px] leading-relaxed text-muted-foreground">
            Refael.ai אינה קשורה ל HeyGen ואין אישור או שיוך בין השירותים. ההשוואה מתייחסת לאופן העבודה בלבד.
          </p>
        </Section>

        <Section id="more">
          <div className="mx-auto max-w-[760px] text-center">
            <H2>רוצים לראות עוד?</H2>
            <Lead center>צפו בסרטונים נוספים או הכירו את הפרויקטים הניסיוניים שלנו.</Lead>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <Link to="/content?lang=he" className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary">
              <Captions className="h-6 w-6 text-primary" aria-hidden />
              <h3 className="mt-4 text-xl">סרטוני אווטאר בעברית</h3>
              <p className="mt-2 text-muted-foreground">לצפייה בדוגמאות ובאפשרויות לתוכן מוכן לפרסום.</p>
              <span className="mt-4 inline-flex items-center gap-2 font-semibold text-primary">
                לעמוד התוכן <ArrowLeft className="h-4 w-4" aria-hidden />
              </span>
            </Link>
            <Link to="/lab" className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary">
              <FileCheck2 className="h-6 w-6 text-primary" aria-hidden />
              <h3 className="mt-4 text-xl">המעבדה והדגמות</h3>
              <p className="mt-2 text-muted-foreground">לפרויקטים ניסיוניים ודמויות AI אינטראקטיביות.</p>
              <span className="mt-4 inline-flex items-center gap-2 font-semibold text-primary">
                למעבדה <ArrowLeft className="h-4 w-4" aria-hidden />
              </span>
            </Link>
          </div>
          <div className="mt-6 text-center">
            <Link to="/" className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
              דף הבית <ArrowLeft className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Section>

        <Section id="faq">
          <div className="mx-auto max-w-[760px] text-center">
            <H2>שאלות לפני שמתחילים</H2>
            <Lead center>תשובות קצרות וגלויות, בלי אותיות קטנות.</Lead>
          </div>
          <dl className="mx-auto mt-10 max-w-[850px] space-y-4">
            {FAQS.map(item => (
              <div key={item.q} className="rounded-2xl border border-border bg-card p-6">
                <dt className="text-xl font-semibold">{item.q}</dt>
                <dd className="mt-3 leading-relaxed text-muted-foreground">{item.a}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section className="text-center">
          <div className="mx-auto max-w-[720px]">
            <H2>רוצים לבדוק את הטקסט שלכם?</H2>
            <Lead center>שלחו טקסט קצר וקבלו דוגמה חינם.</Lead>
            <div className="mt-8">
              <WaButton text="AVATAR HEYGEN" label="דוגמה חינם בוואטסאפ" source="heygen_alternative_he_bottom" />
              <p className="mt-3 text-sm text-muted-foreground">שלחו AVATAR HEYGEN</p>
            </div>
            <Disclosure>המגישה בסרטון היא דמות AI. העסקים והתסריטים הם דוגמאות.</Disclosure>
          </div>
        </Section>
      </div>
    </SiteLayout>
  );
}
