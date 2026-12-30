import {
  DOCUMENT,
  DestroyRef,
  Injectable,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { fetchContact } from '../contact/contact.helper';
import { CONTENT_EN } from '../content/content.en.constant';
import { CONTENT_ES } from '../content/content.es.constant';
import { BookContent, ContactLink, Lang } from '../content/content.model';
import { PageSound } from '../sound/page-sound';
import {
  buildPages,
  clampPage,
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
import { Turn } from './book.model';

const CONTENT: Record<Lang, BookContent> = { en: CONTENT_EN, es: CONTENT_ES };
const LANG_KEY = 'bookfolio-lang';
/** Too narrow, or too tall, for two readable pages side by side. */
const SINGLE_PAGE_QUERY = '(max-width: 900px), (max-aspect-ratio: 1/1)';

/**
 * The state of the book: the open page, the language and the layout, and what follows from them.
 * Keeps the address bar, the document title and the saved language in step.
 */
@Injectable({ providedIn: 'root' })
export class BookFacade {
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView!;

  private readonly sound = inject(PageSound);

  private readonly _lang = signal<Lang>(pickLang(this.readLang(), this.window.navigator.language));
  private readonly _page = signal(0);
  private readonly _single = signal(false);
  private readonly contacts = signal<Record<Lang, ContactLink[]> | null>(null);
  private readonly _contactFailed = signal(false);
  /** The latest move, which decides when each sheet starts to turn. */
  private readonly turn = signal<Turn>({ from: 0, to: 0 });

  readonly lang = this._lang.asReadonly();
  /** The open page, counting from 0. On a spread, either of the two. */
  readonly page = this._page.asReadonly();
  /** Whether the screen shows one page at a time instead of a spread. */
  readonly single = this._single.asReadonly();
  /** Whether the last attempt to load the contact details failed. */
  readonly contactFailed = this._contactFailed.asReadonly();

  readonly content = computed(() => CONTENT[this.lang()]);
  readonly pages = computed(() => buildPages(this.content()));
  readonly leaves = computed(() => toLeaves(this.pages()));
  /** How many sheets lie on the left. */
  readonly turned = computed(() => turnedLeaves(this.page()));
  /** The pages facing the reader, one or two. */
  readonly visible = computed(() => visiblePages(this.page(), this.single(), this.pages().length));
  /** Empty until the reader first reaches the contact page. */
  readonly contact = computed(() => this.contacts()?.[this.lang()] ?? []);
  readonly atStart = computed(() => this.visible()[0] === 0);
  readonly atEnd = computed(() => this.visible().at(-1) === this.pages().length - 1);
  /** How long each sheet waits before turning, in ms. */
  readonly delays = computed(() =>
    this.leaves().map((leaf) => leafDelay(leaf.index, this.turn())),
  );
  /** The table of contents: the pages that have an entry, and where they are. */
  readonly toc = computed(() =>
    this.pages().flatMap(({ toc, slug }, page) =>
      toc ? [{ label: toc, url: pagePath(this.lang(), slug), page }] : [],
    ),
  );

  /** Which half of the spread is centred: only the right, only the left, or both. */
  readonly focus = computed<'left' | 'right' | 'both'>(() => {
    if (this.atStart()) return 'right';
    if (this.atEnd()) return 'left';
    if (!this.single()) return 'both';
    return this.page() % 2 ? 'left' : 'right';
  });

  constructor() {
    this.watchViewport();
    this.openFromUrl();

    effect(async () => {
      const reached = this.visible().some((page) => this.pages()[page].kind === 'contact');
      if (!reached || untracked(this.contacts)) return;
      try {
        this.contacts.set(await fetchContact());
        this._contactFailed.set(false);
      } catch {
        // Tried again the next time the page comes into view.
        this._contactFailed.set(true);
      }
    });

    effect(() => {
      const { name, title } = this.content();
      this.document.documentElement.lang = this.lang();
      this.document.title = `${name.join(' ')} | ${title}`;
    });
  }

  /** Turns forward by one page or one spread. */
  next(): void {
    this.goTo(step(this.page(), 1, this.single(), this.pages().length));
  }

  /** Turns back by one page or one spread. */
  previous(): void {
    this.goTo(step(this.page(), -1, this.single(), this.pages().length));
  }

  /** Opens the book at a page, with its sound, and puts the page in the address. */
  goTo(target: number): void {
    const page = clampPage(target, this.pages().length);
    if (page === this.page()) return;
    const turn = { from: this.turned(), to: turnedLeaves(page) };
    this.turn.set(turn);
    this._page.set(page);
    this.writeUrl();
    this.sound.play(turnSounds(turn, this.leaves().length));
  }

  /** Changes the language and remembers it. */
  setLang(lang: Lang): void {
    this._lang.set(lang);
    this.writeUrl();
    try {
      this.window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Storage can be blocked; the choice then lasts for this visit only.
    }
  }

  private readLang(): string | null {
    try {
      return this.window.localStorage.getItem(LANG_KEY);
    } catch {
      return null;
    }
  }

  /** Opens the language and page named in the address, then rewrites it in full. */
  private openFromUrl(): void {
    const { pathname } = this.window.location;
    const linked = parsePath(pathname);
    if (linked.lang) this._lang.set(linked.lang);
    const page = this.pages().findIndex((p) => p.slug === linked.slug);
    if (page >= 0) this.goTo(page);
    this.writeUrl();
  }

  /** Puts the language and the open page in the address, without adding to the history. */
  private writeUrl(): void {
    const path = pagePath(this.lang(), this.pages()[this.page()].slug);
    this.window.history.replaceState(null, '', path + this.window.location.search);
  }

  /** Switches between one page and a spread as the window changes shape. */
  private watchViewport(): void {
    const query = this.window.matchMedia(SINGLE_PAGE_QUERY);
    const update = () => this._single.set(query.matches);
    update();
    query.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', update));
  }
}
