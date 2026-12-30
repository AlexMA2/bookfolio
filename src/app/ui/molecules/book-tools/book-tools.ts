import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ControlButton } from '../../atoms/control-button/control-button';
import { Icon } from '../../atoms/icon/icon';

/** The sound switch and the shortcut to the table of contents. */
@Component({
  selector: 'div[appBookTools]',
  imports: [ControlButton, Icon],
  templateUrl: './book-tools.html',
  styleUrl: './book-tools.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tools' },
})
export class BookTools {
  readonly soundOn = input.required<boolean>();
  readonly soundLabel = input.required<string>();
  readonly contentsLabel = input.required<string>();
  readonly soundToggle = output<void>();
  readonly contentsOpen = output<void>();
}
