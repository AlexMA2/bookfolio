import { CONTENT_EN } from '../content/content.en.constant';
import { CONTENT_ES } from '../content/content.es.constant';
import {
  buildPages,
  leafDelay,
  pagePath,
  parsePath,
  pickLang,
  step,
  toLeaves,
  turnedLeaves,
  turnSounds,
  visiblePages,
} from './book.helper';

describe('book layout', () => {
  const en = buildPages(CONTENT_EN);
  const es = buildPages(CONTENT_ES);

  it('fills whole sheets, from cover to back cover', () => {
    const leaves = toLeaves(en);
    expect(leaves[0].front.kind).toBe('cover');
    expect(leaves.at(-1)!.back.kind).toBe('back-cover');
  });

  it('refuses an odd number of pages', () => {
    expect(() => toLeaves(en.slice(1))).toThrow();
  });

  it('has the same pages in both languages, with unique slugs', () => {
    expect(es.map((p) => p.slug)).toEqual(en.map((p) => p.slug));
    expect(new Set(en.map((p) => p.slug)).size).toBe(en.length);
  });

  it('opens every job on a left-hand page and prints all its highlights', () => {
    for (const job of CONTENT_EN.jobs) {
      expect(en.findIndex((p) => p.slug === job.slug) % 2).toBe(1);
      const printed = en.flatMap((p) => (p.kind === 'job' && p.job === job ? p.highlights : []));
      expect(printed).toEqual(job.highlights);
    }
  });
});

describe('page turning', () => {
  it('counts the sheets on the left', () => {
    expect([0, 1, 2, 3, 19].map(turnedLeaves)).toEqual([0, 1, 1, 2, 10]);
  });

  it('walks spread by spread and stops at both ends', () => {
    expect(step(0, 1, false, 20)).toBe(1);
    expect(step(2, 1, false, 20)).toBe(3);
    expect(step(1, -1, false, 20)).toBe(0);
    expect(step(19, 1, false, 20)).toBe(19);
    expect(step(0, -1, false, 20)).toBe(0);
  });

  it('walks page by page in single mode', () => {
    expect(step(1, 1, true, 20)).toBe(2);
    expect(step(0, -1, true, 20)).toBe(0);
  });

  it('knows which pages face the reader', () => {
    expect(visiblePages(0, false, 20)).toEqual([0]);
    expect(visiblePages(4, false, 20)).toEqual([3, 4]);
    expect(visiblePages(19, false, 20)).toEqual([19]);
    expect(visiblePages(4, true, 20)).toEqual([4]);
  });

  it('staggers only the sheets that move, in the direction they move', () => {
    expect([0, 1, 2, 3].map((l) => leafDelay(l, { from: 1, to: 3 }))).toEqual([0, 0, 70, 0]);
    expect([0, 1, 2, 3].map((l) => leafDelay(l, { from: 3, to: 1 }))).toEqual([0, 70, 0, 0]);
  });
});

describe('turnSounds', () => {
  it('sounds every sheet that moves and marks the hard covers', () => {
    expect(turnSounds({ from: 0, to: 2 }, 10)).toEqual([
      { delay: 0, board: true },
      { delay: 70, board: false },
    ]);
    expect(turnSounds({ from: 10, to: 9 }, 10)).toEqual([{ delay: 0, board: true }]);
  });

  it('is silent when the view only slides across an open spread', () => {
    expect(turnSounds({ from: 2, to: 2 }, 10)).toEqual([]);
  });
});

describe('page addresses', () => {
  it('reads the language and the page', () => {
    expect(parsePath('/en/invian')).toEqual({ lang: 'en', slug: 'invian' });
    expect(parsePath('/es/')).toEqual({ lang: 'es', slug: '' });
    expect(parsePath('/invian')).toEqual({ lang: null, slug: 'invian' });
    expect(parsePath('/')).toEqual({ lang: null, slug: '' });
  });

  it('writes them back, with the cover as the language alone', () => {
    expect(pagePath('en', 'invian')).toBe('/en/invian');
    expect(pagePath('es', 'cover')).toBe('/es');
  });
});

describe('pickLang', () => {
  it('prefers the saved choice, then the browser', () => {
    expect(pickLang('en', 'es-PE')).toBe('en');
    expect(pickLang(null, 'es-PE')).toBe('es');
    expect(pickLang('xx', 'fr')).toBe('en');
  });
});
