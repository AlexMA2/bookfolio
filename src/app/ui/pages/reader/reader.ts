import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BookFacade } from '../../../core/book/book.facade';
import { PageSound } from '../../../core/sound/page-sound';
import { Book } from '../../organisms/book/book';
import { ControlBar } from '../../organisms/control-bar/control-bar';
import { ReaderTemplate } from '../../templates/reader-template/reader-template';

/**
 * The only screen. Connects the state of the book to the components below, and turns keys,
 * swipes and buttons into page turns.
 */
@Component({
  selector: 'app-reader-page',
  imports: [Book, ControlBar, ReaderTemplate],
  templateUrl: './reader.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
    '(document:keydown)': 'onKey($event)',
  },
})
export class ReaderPage {
  protected readonly book = inject(BookFacade);
  protected readonly sound = inject(PageSound);
  protected readonly labels = computed(() => this.book.content().labels);

  /** Where the reader is, such as "Page 4–5 of 20". */
  protected readonly position = computed(() => {
    const visible = this.book.visible();
    const range = visible.map((p) => p + 1).join('–');
    return `${this.labels().page} ${range} ${this.labels().of} ${this.book.pages().length}`;
  });
  protected readonly heading = computed(() => this.book.pages()[this.book.visible()[0]].title);

  /** Arrow keys turn the page; Home and End go to the covers. */
  protected onKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    switch (event.key) {
      case 'ArrowRight':
        return this.book.next();
      case 'ArrowLeft':
        return this.book.previous();
      case 'Home':
        return this.book.goTo(0);
      case 'End':
        return this.book.goTo(this.book.pages().length - 1);
    }
  }

  protected onSwipe(direction: 1 | -1): void {
    if (direction === 1) this.book.next();
    else this.book.previous();
  }

  protected openContents(): void {
    this.book.goTo(this.book.pages().findIndex((p) => p.kind === 'contents'));
  }
}
