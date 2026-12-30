import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ReaderPage } from './ui/pages/reader/reader';

/** Root of the application: nothing but the reader. */
@Component({
  selector: 'app-root',
  imports: [ReaderPage],
  template: '<app-reader-page />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
