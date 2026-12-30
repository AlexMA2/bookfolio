import { BookContent, Lang } from '../content/content.model';
import { Leaf, Page, SheetSound, Turn } from './book.model';

/** Pause between consecutive sheets when several turn at once. */
const STAGGER_MS = 70;

/**
 * Lays the CV out as pages. Odd positions are left-hand pages, even ones are right-hand
 * pages, so the order below decides what faces what.
 */
export function buildPages(content: BookContent): Page[] {
  const { labels } = content;
  const pages: Page[] = [
    { kind: 'cover', slug: 'cover', title: labels.cover },
    { kind: 'endpaper', slug: 'ex-libris', title: labels.exLibris, bookplate: true },
    { kind: 'title', slug: 'title', title: labels.titlePage },
    { kind: 'contents', slug: 'contents', title: labels.contents },
    { kind: 'profile', slug: 'profile', title: labels.profile, toc: labels.profile },
  ];

  content.jobs.forEach((job, i) => {
    const base = { kind: 'job', chapter: i + 1, job, title: job.company } as const;
    pages.push(
      {
        ...base,
        slug: job.slug,
        toc: job.company,
        opening: true,
        highlights: job.highlights.slice(0, 1),
      },
      { ...base, slug: `${job.slug}-2`, opening: false, highlights: job.highlights.slice(1) },
    );
  });

  const half = Math.ceil(content.skills.length / 2);
  pages.push(
    {
      kind: 'skills',
      slug: 'skills',
      title: labels.skills,
      toc: labels.skills,
      opening: true,
      groups: content.skills.slice(0, half),
    },
    {
      kind: 'skills',
      slug: 'skills-2',
      title: labels.skills,
      opening: false,
      groups: content.skills.slice(half),
    },
  );

  content.projects.forEach((project, i) =>
    pages.push({
      kind: 'project',
      slug: project.slug,
      title: project.name,
      toc: i === 0 ? labels.projects : undefined,
      opening: i === 0,
      project,
    }),
  );

  pages.push(
    { kind: 'education', slug: 'education', title: labels.education, toc: labels.education },
    { kind: 'contact', slug: 'contact', title: labels.contact, toc: labels.contact },
    { kind: 'colophon', slug: 'colophon', title: labels.colophon },
    { kind: 'endpaper', slug: 'endpaper', title: labels.backCover, bookplate: false },
    { kind: 'back-cover', slug: 'back-cover', title: labels.backCover },
  );
  return pages;
}

/** Pairs the pages into sheets. Throws if one page would be left without a back. */
export function toLeaves(pages: Page[]): Leaf[] {
  if (pages.length % 2) {
    throw new Error(`A book needs an even number of pages, got ${pages.length}`);
  }
  const leaves: Leaf[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    leaves.push({ index: i / 2, front: pages[i], back: pages[i + 1] });
  }
  return leaves;
}

/** How many sheets lie on the left when the given page is open. */
export function turnedLeaves(page: number): number {
  return Math.ceil(page / 2);
}

/** The nearest page that exists. */
export function clampPage(page: number, count: number): number {
  return Math.min(Math.max(page, 0), count - 1);
}

/** Next stop in reading order: one page at a time, or one spread at a time. */
export function step(page: number, direction: 1 | -1, single: boolean, count: number): number {
  if (single) return clampPage(page + direction, count);
  return clampPage((turnedLeaves(page) + direction) * 2 - 1, count);
}

/** The pages facing the reader. */
export function visiblePages(page: number, single: boolean, count: number): number[] {
  if (single) return [page];
  const left = turnedLeaves(page) * 2 - 1;
  return [left, left + 1].filter((p) => p >= 0 && p < count);
}

/** Delay for one sheet so that a long jump riffles instead of turning as a block. */
export function leafDelay(leaf: number, { from, to }: Turn): number {
  if (leaf >= from && leaf < to) return (leaf - from) * STAGGER_MS;
  if (leaf >= to && leaf < from) return (from - 1 - leaf) * STAGGER_MS;
  return 0;
}

/** The sheets heard during a turn. None when only the view moves within a spread. */
export function turnSounds(turn: Turn, leafCount: number): SheetSound[] {
  const sounds: SheetSound[] = [];
  for (let leaf = Math.min(turn.from, turn.to); leaf < Math.max(turn.from, turn.to); leaf++) {
    sounds.push({ delay: leafDelay(leaf, turn), board: leaf === 0 || leaf === leafCount - 1 });
  }
  return sounds;
}

/** Reads an address such as /en/invian. Either part may be missing. */
export function parsePath(path: string): { lang: Lang | null; slug: string } {
  const parts = path.split('/').filter(Boolean);
  const lang = parts[0] === 'en' || parts[0] === 'es' ? parts.shift() as Lang : null;
  return { lang, slug: parts.join('/') };
}

/** The address of a page. The cover is the language on its own, such as /en. */
export function pagePath(lang: Lang, slug: string): string {
  return slug === 'cover' ? `/${lang}` : `/${lang}/${slug}`;
}

/** The reader's saved language, or else the closest to the browser's. */
export function pickLang(stored: string | null, preferred: string): Lang {
  if (stored === 'en' || stored === 'es') return stored;
  return preferred.toLowerCase().startsWith('es') ? 'es' : 'en';
}
