import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** How far a finger must travel sideways to turn the page. */
const SWIPE_PX = 45;

/**
 * The layout of the reader: the book on the desk, the controls below. Sizes the pages to the
 * screen and reports swipes across the desk.
 */
@Component({
  selector: 'app-reader-template',
  templateUrl: './reader-template.html',
  styleUrl: './reader-template.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.single]': 'single()' },
})
export class ReaderTemplate {
  /** Whether the screen shows one page at a time instead of a spread. */
  readonly single = input.required<boolean>();
  /** A swipe towards the next page (1) or the previous one (-1). */
  readonly swiped = output<1 | -1>();

  /** Where the current touch began, or null when there is none. */
  private swipeStart: { x: number; y: number } | null = null;

  /** Starts following a touch. A mouse drag selects text instead. */
  protected onPointerDown(event: PointerEvent): void {
    const swipeable = event.isPrimary && event.pointerType !== 'mouse';
    this.swipeStart = swipeable ? { x: event.clientX, y: event.clientY } : null;
  }

  /** Reports the touch if it was a clearly sideways swipe. */
  protected onPointerUp(event: PointerEvent): void {
    if (!this.swipeStart || !event.isPrimary) return;
    const dx = event.clientX - this.swipeStart.x;
    const dy = event.clientY - this.swipeStart.y;
    this.swipeStart = null;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    this.swiped.emit(dx < 0 ? 1 : -1);
  }

  /** Forgets the touch when the browser takes it over, to scroll for example. */
  protected cancelSwipe(): void {
    this.swipeStart = null;
  }
}
