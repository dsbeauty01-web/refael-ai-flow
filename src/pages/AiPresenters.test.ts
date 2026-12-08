import { describe, expect, it } from 'vitest';
import { PRESENTER_OFFER, PRESENTER_WA_HREF } from './AiPresenters';

describe('AI presenter offer', () => {
  it('prices up to 120 minutes of finished video at $99', () => {
    expect(PRESENTER_OFFER.priceUsd).toBe(99);
    expect(PRESENTER_OFFER.maxMinutes).toBe(120);
  });

  it('promises the first videos within 48 hours', () => {
    expect(PRESENTER_OFFER.firstDeliveryHours).toBe(48);
  });

  it('uses the approved AVATAR WhatsApp link', () => {
    expect(PRESENTER_WA_HREF).toBe('https://wa.me/972533217125?text=AVATAR');
  });
});
