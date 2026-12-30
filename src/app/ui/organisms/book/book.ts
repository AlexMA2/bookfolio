import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Leaf, TocEntry } from '../../../core/book/book.model';
import { BookContent, ContactLink } from '../../../core/content/content.model';
import { BookPage } from '../book-page/book-page';

/** The book itself: a stack of sheets that turn. */
@Component({
  selector: 'div[appBook]',
  imports: [BookPage],
  templateUrl: './book.html',
  styleUrl: './book.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'book',
    '[class.focus-left]': "focus() === 'left'",
    '[class.focus-right]': "focus() === 'right'",
    '[style.--turned]': 'turned()',
    '[style.--leaves]': 'leaves().length',
  },
})
export class Book {
  readonly leaves = input.required<Leaf[]>();
  /** How many sheets lie on the left. */
  readonly turned = input.required<number>();
  /** Which half of the spread is centred. */
  readonly focus = input.required<'left' | 'right' | 'both'>();
  /** The pages facing the reader; the others are inert. */
  readonly visible = input.required<number[]>();
  /** How long each sheet waits before turning, in ms. */
  readonly delays = input.required<number[]>();
  readonly content = input.required<BookContent>();
  readonly contact = input.required<ContactLink[]>();
  readonly contactFailed = input.required<boolean>();
  readonly toc = input.required<TocEntry[]>();
  /** Asks the book to open at a page, counting from 0. */
  readonly goTo = output<number>();
}
