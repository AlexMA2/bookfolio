import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Page } from '../book/book.model';
import { BookContent, ContactLink } from '../content/content.model';

/** Pages that carry no page number, as in a printed book. */
const UNNUMBERED: Page['kind'][] = ['cover', 'endpaper', 'title', 'back-cover'];

/** One printed page. Its template depends on the kind of page. */
@Component({
  selector: 'app-page',
  templateUrl: './page.html',
  styleUrl: './page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'page().kind', '[class.left]': 'number() % 2 === 0' },
})
export class PageView {
  readonly page = input.required<Page>();
  /** Printed page number, counting from 1. Even numbers fall on the left. */
  readonly number = input.required<number>();
  readonly content = input.required<BookContent>();
  /** Empty until the contact details have loaded. */
  readonly contact = input.required<ContactLink[]>();
  readonly contactFailed = input.required<boolean>();
  readonly toc = input.required<{ label: string; slug: string; page: number }[]>();
  /** Asks the book to open at a page, counting from 0. */
  readonly goTo = output<number>();

  protected readonly numbered = computed(() => !UNNUMBERED.includes(this.page().kind));
}
