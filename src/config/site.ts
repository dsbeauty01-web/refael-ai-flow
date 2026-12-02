import routesJson from './routes.json';
import type { Language } from '@/contexts/LanguageContext';

export type L10n = { he: string; en: string; th: string };

export type RouteMeta = {
  path: string;
  priority: number;
  changefreq?: string;
  title?: L10n;
  description?: L10n;
};

export const SITE_URL: string = routesJson.siteUrl;
export const ROUTES: RouteMeta[] = routesJson.routes as RouteMeta[];
export const DEFAULT_LANGUAGE: Language = 'he';

/**
 * Public pricing switch.
 * Refael's rule: no public or monthly prices on the site or in posts. Every price
 * on the site renders through <Price>, so flipping this one flag brings them back.
 */
export const SHOW_PRICES = false;

/** Absolute URL for a path in a language. Hebrew is the default, so it carries no ?lang. */
export function urlFor(path: string, lang: Language): string {
  const clean = path === '/' ? '/' : path.replace(/\/+$/, '');
  return `${SITE_URL}${clean}${lang === DEFAULT_LANGUAGE ? '' : `?lang=${lang}`}`;
}

export function routeMeta(path: string): RouteMeta | undefined {
  return ROUTES.find(r => r.path === path);
}

/** 1200x630 social cards (public/og/, rendered by scripts/og-cards). One per language. */
export const OG_IMAGE: Record<Language, string> = {
  he: `${SITE_URL}/og/site-he.jpg`,
  en: `${SITE_URL}/og/site-en.jpg`,
  th: `${SITE_URL}/og/site-th.jpg`,
};

export type Product = {
  path: string;
  name: L10n;
  blurb: L10n;
  /** card image per language (Thai shows the Thai host, Hebrew the original live) */
  image: L10n;
  alt: L10n;
};

/**
 * What Refael sells, in the order a visitor should meet them (Dec 2026 restructure:
 * stores first, then services & bookings, then live selling; voices as the extra).
 * Used by the header menu and the footer site map. Older pages (/live-avatar, /ai-avatar,
 * /brand-character, /avatar-videos) stay routed for old links but are not listed.
 */
export const PRODUCTS: Product[] = [
  {
    path: '/stores',
    name: { he: 'לחנויות אונליין', en: 'For online stores', th: 'For online stores' },
    blurb: {
      he: 'מוכרת AI בדף המוצר: אומרת שלום, עונה בקול ומכניסה לעגלה. עובד עם Shopify.',
      en: 'An AI salesperson on your product pages: says hi, answers out loud, adds to cart. Works with Shopify.',
      th: 'An AI salesperson on your product pages: says hi, answers out loud, adds to cart. Works with Shopify.',
    },
    image: { he: '/videos/store-long.jpg', en: '/videos/store-long.jpg', th: '/videos/store-long.jpg' },
    alt: { he: 'עוזרת AI בחנות הדגמה', en: 'An AI shop assistant on a demo store', th: 'An AI shop assistant on a demo store' },
  },
  {
    path: '/services',
    name: { he: 'לעסקי שירות ותורים', en: 'For services & bookings', th: 'For services & bookings' },
    blurb: {
      he: 'קליניקות, מספרות וסטודיו: עונה למבקרים ושומרת את הליד. 10 ימים חינם.',
      en: 'Clinics, salons and studios: answers visitors and keeps the lead. 10 days free.',
      th: 'Clinics, salons and studios: answers visitors and keeps the lead. 10 days free.',
    },
    image: { he: '/agent/face.jpg', en: '/agent/face.jpg', th: '/agent/face.jpg' },
    alt: { he: 'עוזרת AI בפינת אתר', en: 'An AI assistant in the corner of a website', th: 'An AI assistant in the corner of a website' },
  },
  {
    path: '/live',
    name: { he: 'ללייב מכירות', en: 'For live selling', th: 'สำหรับไลฟ์ขายของ' },
    blurb: {
      he: 'מנחה AI שמריצה את הלייב, או עומדת לידכם כמנחה שותפה.',
      en: 'An AI host that runs your live, or stands next to you as a co-host.',
      th: 'An AI host that runs your live, or stands next to you as a co-host.',
    },
    image: { he: '/videos/live-cohost-moves.jpg', en: '/videos/live-cohost-moves.jpg', th: '/videos/live-cohost-moves.jpg' },
    alt: { he: 'מנחה שותפה AI בלייב בדיקה', en: 'An AI co-host on a live test', th: 'An AI co-host on a live test' },
  },
  {
    path: '/content',
    name: { he: 'תוכן וידאו AI למותגים', en: 'AI video content for brands', th: 'AI video content for brands' },
    blurb: {
      he: 'סרטוני מגיש AI בעברית ובאנגלית. אנחנו עושים הכל, אתם מקבלים MP4.',
      en: 'AI presenter videos in English and Hebrew. We do the work, you get MP4 files.',
      th: 'AI presenter videos in English and Hebrew. We do the work, you get MP4 files.',
    },
    image: { he: '/maya/nova-en.jpg', en: '/maya/nova-en.jpg', th: '/maya/nova-en.jpg' },
    alt: { he: 'מגישה AI בסרטון מוצר', en: 'An AI presenter in a product video', th: 'An AI presenter in a product video' },
  },
  {
    path: '/voices',
    name: { he: 'סוכני קול', en: 'Voice agents', th: 'เอเจนต์เสียง' },
    blurb: {
      he: 'פקידת קבלה, מספר סיפורים ומנחי שידור. לחצו ודברו איתם עכשיו.',
      en: 'A receptionist, a storyteller and live hosts. Click and talk to them now.',
      th: 'พนักงานต้อนรับ นักเล่าเรื่อง และพิธีกรไลฟ์ กดแล้วคุยได้ทันที',
    },
    image: { he: '/voices/host-female.webp', en: '/voices/host-female.webp', th: '/voices/host-female.webp' },
    alt: { he: 'המארחת, סוכנת קול', en: 'The Host, a voice agent', th: 'พิธีกร เอเจนต์เสียง' },
  },
];

export const LANGUAGE_NAMES: L10n = { he: 'עברית', en: 'English', th: 'ไทย' };
