import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ControlButton } from '../../atoms/control-button/control-button';
import { Icon } from '../../atoms/icon/icon';

/** The two arrows, with the reader's place between them. */
@Component({
  selector: 'div[appPageTurner]',
  imports: [ControlButton, Icon],
  templateUrl: './page-turner.html',
  styleUrl: './page-turner.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'turner' },
})
export class PageTurner {
  /** Title of the open page. */
  readonly heading = input.required<string>();
  /** Such as "Page 4–5 of 20". */
  readonly position = input.required<string>();
  readonly atStart = input.required<boolean>();
  readonly atEnd = input.required<boolean>();
  readonly previousLabel = input.required<string>();
  readonly nextLabel = input.required<string>();
  readonly previous = output<void>();
  readonly next = output<void>();
}
