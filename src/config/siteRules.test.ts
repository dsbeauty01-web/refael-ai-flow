import { describe, expect, it } from 'vitest';
import { AVAILABLE_LANGUAGES, LEGACY_DESTINATIONS, normalizeLanguage, PHONE_NAV } from './siteRules';

describe('site-wide navigation rules', () => {
  it('offers only English and Hebrew', () => {
    expect([...AVAILABLE_LANGUAGES]).toEqual(['en', 'he']);
  });
  it('falls back from Thai to English, preserving Hebrew', () => {
    expect(normalizeLanguage('th')).toBe('en');
    expect(normalizeLanguage('he')).toBe('he');
    expect(normalizeLanguage('en')).toBe('en');
  });
  it('orders the phone navigation before the language switch', () => {
    expect(PHONE_NAV.map(item => item.path)).toEqual(['/stores', '/services', '/live', '/content', '/stores#pricing', '/about']);
  });
  for (const [path, destination] of [['/live-selling', '/live'], ['/maya.html', '/live'], ['/clinics', '/services'], ['/customer-service', '/services']]) {
    it(`moves ${path} to ${destination}`, () => {
      expect(LEGACY_DESTINATIONS[path]).toBe(destination);
    });
  }
});
