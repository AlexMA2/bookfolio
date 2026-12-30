import { Highlight, Job, Project, SkillGroup } from '../content/content.model';

/** What every page has, whatever its kind. */
interface PageBase {
  /** Stable across languages; used in the page's address. */
  slug: string;
  title: string;
  /** Listed in the table of contents. */
  toc?: string;
}

/** A page of the book. `kind` picks its template in book-page.html. */
export type Page = PageBase &
  (
    | { kind: 'cover' }
    | { kind: 'endpaper'; bookplate: boolean }
    | { kind: 'title' }
    | { kind: 'contents' }
    | { kind: 'profile' }
    | { kind: 'job'; chapter: number; job: Job; opening: boolean; highlights: Highlight[] }
    | { kind: 'skills'; groups: SkillGroup[]; opening: boolean }
    | { kind: 'project'; project: Project; opening: boolean }
    | { kind: 'education' }
    | { kind: 'contact' }
    | { kind: 'colophon' }
    | { kind: 'back-cover' }
  );

/** A line of the table of contents, and the page it leads to, counting from 0. */
export interface TocEntry {
  label: string;
  url: string;
  page: number;
}

/** One sheet of the book: two consecutive pages, printed back to back. */
export interface Leaf {
  index: number;
  front: Page;
  back: Page;
}

/** A move through the book, as the number of sheets on the left before and after it. */
export interface Turn {
  from: number;
  to: number;
}

/** One sheet to be heard: when it lifts, in ms, and whether it is a hard cover. */
export interface SheetSound {
  delay: number;
  board: boolean;
}
