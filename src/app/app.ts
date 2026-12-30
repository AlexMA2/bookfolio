import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Book } from './book/book';

/** Root of the application: nothing but the book. */
@Component({
  selector: 'app-root',
  imports: [Book],
  template: '<app-book />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
