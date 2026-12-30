import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Labels, Lang } from '../../../core/content/content.model';
import { BookTools } from '../../molecules/book-tools/book-tools';
import { LanguageSwitch } from '../../molecules/language-switch/language-switch';
import { PageTurner } from '../../molecules/page-turner/page-turner';

/** The bar under the desk: language, page turning and tools. */
@Component({
  selector: 'nav[appControlBar]',
  imports: [BookTools, LanguageSwitch, PageTurner],
  templateUrl: './control-bar.html',
  styleUrl: './control-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'controls' },
})
export class ControlBar {
  readonly labels = input.required<Labels>();
  readonly lang = input.required<Lang>();
  readonly heading = input.required<string>();
  readonly position = input.required<string>();
  readonly atStart = input.required<boolean>();
  readonly atEnd = input.required<boolean>();
  readonly soundOn = input.required<boolean>();
  readonly langChange = output<Lang>();
  readonly previous = output<void>();
  readonly next = output<void>();
  readonly soundToggle = output<void>();
  readonly contentsOpen = output<void>();
}
