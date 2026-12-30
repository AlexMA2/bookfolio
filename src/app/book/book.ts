import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Lang } from '../content/content.model';
import { PageView } from '../page/page';
import { PageSound } from '../sound/page-sound';
import { BookFacade } from './book.facade';

/** How far a finger must travel sideways to turn the page. */
const SWIPE_PX = 45;

/** The book on the desk and its controls. Turns keys, swipes and buttons into page turns. */
@Component({
  selector: 'app-book',
  imports: [PageView],
  templateUrl: './book.html',
  styleUrl: './book.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.single]': 'book.single()',
    '(document:keydown)': 'onKey($event)',
  },
})
export class Book {
  protected readonly book = inject(BookFacade);
  protected readonly sound = inject(PageSound);
  protected readonly labels = computed(() => this.book.content().labels);
  protected readonly langs: Lang[] = ['es', 'en'];

  /** Where the reader is, such as "Page 4–5 of 20". */
  protected readonly position = computed(() => {
    const visible = this.book.visible();
    const range = visible.map((p) => p + 1).join('–');
    return `${this.labels().page} ${range} ${this.labels().of} ${this.book.pages().length}`;
  });
  protected readonly heading = computed(() => this.book.pages()[this.book.visible()[0]].title);

  /** Where the current touch began, or null when there is none. */
  private swipeStart: { x: number; y: number } | null = null;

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

  /** Starts following a touch. A mouse drag selects text instead. */
  protected onPointerDown(event: PointerEvent): void {
    const swipeable = event.isPrimary && event.pointerType !== 'mouse';
    this.swipeStart = swipeable ? { x: event.clientX, y: event.clientY } : null;
  }

  /** Turns the page if the touch was a clearly sideways swipe. */
  protected onPointerUp(event: PointerEvent): void {
    if (!this.swipeStart || !event.isPrimary) return;
    const dx = event.clientX - this.swipeStart.x;
    const dy = event.clientY - this.swipeStart.y;
    this.swipeStart = null;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) this.book.next();
    else this.book.previous();
  }

  /** Forgets the touch when the browser takes it over, to scroll for example. */
  protected cancelSwipe(): void {
    this.swipeStart = null;
  }
}
