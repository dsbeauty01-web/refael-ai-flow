import { describe, expect, it } from 'vitest';
import { CONTENT_PRICES, yearQuote } from './Content';

describe('/content year-of-content calculator', () => {
  it('uses the plan prices from the brief', () => {
    expect(CONTENT_PRICES.tryIt.usd).toBe(10);
    expect(CONTENT_PRICES.creator.usd).toBe(49);
    expect(CONTENT_PRICES.year.usd).toBe(149);
    expect(CONTENT_PRICES.bulkPerHourUsd).toBe(30);
  });

  it('under 1 hour: $10 per 10 minutes', () => {
    // 1 x 30 s x 52 = 26 min
    expect(yearQuote(1, 30)).toMatchObject({ minutes: 26, ours: 26, competitor: 25 });
  });

  it('1 to 4 hours: $49 per hour', () => {
    // 2 x 1 min x 52 = 104 min = 1.73 h
    expect(yearQuote(2, 60)).toMatchObject({ minutes: 104, ours: 85, competitor: 101 });
  });

  it('4 hours and up: the $149 per 4 h rate', () => {
    // 5 x 1 min x 52 = 260 min = 4.33 h
    expect(yearQuote(5, 60)).toMatchObject({ minutes: 260, ours: 161, competitor: 251 });
    // 7 x 3 min x 52 = 1092 min = 18.2 h
    expect(yearQuote(7, 180)).toMatchObject({ minutes: 1092, ours: 678, competitor: 1056 });
  });

  it('never costs more than the next plan up', () => {
    // 7 x 30 s x 52 = 182 min = 3.03 h -> capped at the $149 plan
    expect(yearQuote(7, 30).ours).toBe(149);
  });
});
