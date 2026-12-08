import { describe, expect, it } from 'vitest';
import { PRESENTER_OFFER, PRESENTER_WA_HREF } from './AiPresenters';

describe('AI presenter offer', () => {
  it('starts at $10 for 10 minutes of finished video', () => {
    expect(PRESENTER_OFFER.fromUsd).toBe(10);
    expect(PRESENTER_OFFER.fromMinutes).toBe(10);
  });

  it('promises the first videos within 48 hours', () => {
    expect(PRESENTER_OFFER.firstDeliveryHours).toBe(48);
  });

  it('uses the approved AVATAR WhatsApp link', () => {
    expect(PRESENTER_WA_HREF).toBe('https://wa.me/972533217125?text=AVATAR');
  });
});
