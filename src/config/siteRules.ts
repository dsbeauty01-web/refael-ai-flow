/** Shared navigation rules, independent of translated marketing copy. */
export const AVAILABLE_LANGUAGES = ['en', 'he'] as const;
export function normalizeLanguage(value: string | null): 'he' | 'en' {
  return value === 'he' ? 'he' : 'en';
}
export const PHONE_NAV = [
  { path: '/stores', en: 'Online stores', he: 'חנויות אונליין' },
  { path: '/services', en: 'Services', he: 'שירותים' },
  { path: '/live', en: 'Live host', he: 'מנחה לייב' },
  { path: '/content', en: 'Video content', he: 'תוכן וידאו' },
  { path: '/stores#pricing', en: 'Pricing', he: 'מחירים' },
  { path: '/about', en: 'About', he: 'אודות' },
] as const;
export const LEGACY_DESTINATIONS: Record<string, string> = {
  '/live-selling': '/live',
  '/maya.html': '/live',
  '/clinics': '/services',
  '/customer-service': '/services',
};
